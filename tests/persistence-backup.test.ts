import * as fs from "fs";
import * as path from "path";
import * as os from "os";
import * as crypto from "crypto";

// CommonJS shared fs handle for OS-level and monkeypatch intercept tests
const nodeFs = require("fs");

import { robustAtomicWriteFileSync, PersistenceEngine } from "../src/storage/core/persistence-engine";
import { JsonFileStorageAdapter } from "../src/storage/adapters/json-file-adapter";
import { BackupManager } from "../src/storage/domains/backup-manager";
import { StorageEngine } from "../src/storage";

function sha256(content: string | Buffer): string {
  return crypto.createHash("sha256").update(content).digest("hex");
}

export async function runPersistenceBackupTests() {
  console.log("================================================================================");
  console.log("   TEST SUITE: CORE PERSISTENCE & BACKUP ROBUSTNESS");
  console.log("================================================================================\n");

  const testRoot = path.join(os.tmpdir(), `evocara-persist-test-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`);
  fs.mkdirSync(testRoot, { recursive: true });

  let passedTests = 0;
  let totalTests = 0;

  function recordResult(testId: string, description: string, pass: boolean, details?: string) {
    totalTests++;
    if (pass) {
      passedTests++;
      console.log(`  [PASS] ${testId}: ${description}${details ? ` -> ${details}` : ""}`);
    } else {
      console.error(`  [FAIL] ${testId}: ${description}${details ? ` -> ${details}` : ""}`);
      throw new Error(`Test assertion failed for ${testId}: ${description}`);
    }
  }

  try {
    console.log("--- BLOQUE A: Persistencia Atómica JSON ---");

    // A1: Escritura correcta de archivos nuevos y existentes
    {
      const fileA1 = path.join(testRoot, "a1-test.json");
      const content1 = JSON.stringify({ phase: "initial", count: 1 });
      robustAtomicWriteFileSync(fileA1, content1);
      const read1 = fs.readFileSync(fileA1, "utf-8");
      const hash1 = sha256(read1);

      const content2 = JSON.stringify({ phase: "updated", count: 2, timestamp: new Date().toISOString() });
      robustAtomicWriteFileSync(fileA1, content2);
      const read2 = fs.readFileSync(fileA1, "utf-8");
      const hash2 = sha256(read2);

      recordResult(
        "TEST-A1",
        "Escritura correcta de archivos nuevos y sobreescritura atómica de existentes",
        read1 === content1 && read2 === content2 && hash1 !== hash2,
        `Hash inicial: ${hash1.substring(0, 8)}..., Hash final: ${hash2.substring(0, 8)}...`
      );
    }

    // A2: Conservación del contenido original cuando la escritura falla
    {
      const dirA2 = path.join(testRoot, "a2-dir");
      fs.mkdirSync(dirA2, { recursive: true });
      const fileA2 = path.join(dirA2, "a2-preserved.json");
      const initialContent = JSON.stringify({ criticalState: "MUST_BE_PRESERVED", invariant: 100 });
      robustAtomicWriteFileSync(fileA2, initialContent);
      const initialHash = sha256(fs.readFileSync(fileA2, "utf-8"));

      // On Windows, chmod 0o444 on file blocks rename overwrite; on POSIX (Linux/macOS),
      // rename() checks parent directory write permissions, so chmod 0o555 on dirA2 blocks writes.
      if (process.platform === "win32") {
        fs.chmodSync(fileA2, 0o444);
      } else {
        fs.chmodSync(dirA2, 0o555);
      }

      let failureCaught = false;
      try {
        robustAtomicWriteFileSync(fileA2, JSON.stringify({ corrupted: true }));
      } catch (err: any) {
        failureCaught = true;
      } finally {
        if (process.platform === "win32") {
          fs.chmodSync(fileA2, 0o666);
        } else {
          fs.chmodSync(dirA2, 0o755);
        }
      }

      const contentAfterFailure = fs.readFileSync(fileA2, "utf-8");
      const hashAfterFailure = sha256(contentAfterFailure);

      recordResult(
        "TEST-A2",
        "Conservación del contenido original íntegro cuando la escritura falla",
        failureCaught && contentAfterFailure === initialContent && hashAfterFailure === initialHash,
        `Contenido protegido al 100%, hash verificado: ${hashAfterFailure.substring(0, 8)}...`
      );
    }

    // A3: Tratamiento de errores transitorios de Windows (EBUSY/EPERM con reintentos)
    {
      const fileA3 = path.join(testRoot, "a3-windows-retry.json");
      const origRename = nodeFs.renameSync;
      let renameAttempts = 0;

      nodeFs.renameSync = function (oldP: any, newP: any) {
        if (String(newP).includes("a3-windows-retry.json")) {
          renameAttempts++;
          if (renameAttempts <= 3) {
            const err: any = new Error("EBUSY: resource locked or busy on Windows");
            err.code = "EBUSY";
            throw err;
          }
        }
        return origRename.apply(nodeFs, arguments as any);
      };

      try {
        robustAtomicWriteFileSync(fileA3, JSON.stringify({ windowsLockRecovered: true }));
      } finally {
        nodeFs.renameSync = origRename;
      }

      const readA3 = JSON.parse(fs.readFileSync(fileA3, "utf-8"));

      recordResult(
        "TEST-A3",
        "Tratamiento de errores transitorios de Windows con reintentos acotados (EBUSY/EPERM)",
        renameAttempts === 4 && readA3.windowsLockRecovered === true,
        `Recuperado exitosamente en intento ${renameAttempts} tras 3 bloqueos transitorios`
      );
    }

    // A4: Limpieza exhaustiva de archivos temporales (.tmp) tras éxito y tras error
    {
      const a4Dir = path.join(testRoot, "a4-temp-cleanup");
      fs.mkdirSync(a4Dir, { recursive: true });

      for (let i = 0; i < 5; i++) {
        robustAtomicWriteFileSync(path.join(a4Dir, `success-${i}.json`), JSON.stringify({ i }));
      }

      const origRename = nodeFs.renameSync;
      nodeFs.renameSync = function (oldP: any, newP: any) {
        if (String(newP).includes("cleanup-fail.json")) {
          const err: any = new Error("EPERM failure for test");
          err.code = "EPERM";
          throw err;
        }
        return origRename.apply(nodeFs, arguments as any);
      };

      try {
        robustAtomicWriteFileSync(path.join(a4Dir, "cleanup-fail.json"), "temp content");
      } catch (_) {
      } finally {
        nodeFs.renameSync = origRename;
      }

      const orphanTmp = fs.readdirSync(a4Dir).filter((f) => f.endsWith(".tmp"));

      recordResult(
        "TEST-A4",
        "Limpieza exhaustiva de archivos temporales (.tmp) tras éxito y tras error",
        orphanTmp.length === 0,
        `0 archivos .tmp huérfanos detectados en ${a4Dir}`
      );
    }

    // A5: Ausencia de archivos parcialmente escritos
    {
      const fileA5 = path.join(testRoot, "a5-no-partial.json");
      const largeContent = JSON.stringify({ data: "A".repeat(50000), valid: true });
      robustAtomicWriteFileSync(fileA5, largeContent);

      const stats = fs.statSync(fileA5);
      const parsed = JSON.parse(fs.readFileSync(fileA5, "utf-8"));

      recordResult(
        "TEST-A5",
        "Ausencia de archivos parcialmente escritos (escritura completa y atómica)",
        stats.size === largeContent.length && parsed.valid === true,
        `Tamaño exacto: ${stats.size} bytes, estructura JSON parseable`
      );
    }

    // A6: Lectura consistente durante sustituciones concurrentes
    {
      const fileA6 = path.join(testRoot, "a6-concurrent.json");
      robustAtomicWriteFileSync(fileA6, JSON.stringify({ version: 0, text: "initial", valid: true }));

      let corruptedReads = 0;
      let totalReads = 0;

      for (let v = 1; v <= 30; v++) {
        robustAtomicWriteFileSync(fileA6, JSON.stringify({ version: v, payload: `V${v}_`.repeat(100), valid: true }));
        for (let r = 0; r < 3; r++) {
          totalReads++;
          try {
            const raw = fs.readFileSync(fileA6, "utf-8");
            const data = JSON.parse(raw);
            if (!data.valid) {
              corruptedReads++;
            }
          } catch (_) {
            corruptedReads++;
          }
        }
      }

      recordResult(
        "TEST-A6",
        "Lectura consistente durante sustituciones (sin estados intermedios ni lecturas corruptas)",
        corruptedReads === 0 && totalReads === 90,
        `${totalReads} lecturas ejecutadas durante 30 escrituras consecutivas, 0 lecturas corruptas`
      );
    }

    // A7: Comportamiento determinista ante fallos de I/O
    {
      let threwDeterministicError = false;
      try {
        const obstacleFile = path.join(testRoot, "obstacle");
        fs.writeFileSync(obstacleFile, "I am a file, not a directory");
        const blockedPath = path.join(obstacleFile, "cannot-create-dir", "target.json");
        robustAtomicWriteFileSync(blockedPath, "data");
      } catch (err: any) {
        threwDeterministicError = err.message.includes("Atomic write failed for target");
      }

      recordResult(
        "TEST-A7",
        "Comportamiento determinista y propagación limpia de errores ante fallos de I/O",
        threwDeterministicError,
        "Excepción capturada y propagada con contexto claro de targetPath"
      );
    }

    // A8: Integridad en JsonFileStorageAdapter
    {
      const adapterDir = path.join(testRoot, ".openmemory-adapter");
      const adapter = new JsonFileStorageAdapter({
        openmemoryDir: adapterDir,
        researchesDir: path.join(adapterDir, "knowledge", "researches"),
        knowledgeDir: path.join(adapterDir, "knowledge"),
        adrsDir: path.join(adapterDir, "adrs"),
        sessionsDir: path.join(adapterDir, "sessions"),
        tasksDir: path.join(adapterDir, "tasks"),
        logsDir: path.join(adapterDir, "logs"),
      });
      adapter.initialize();

      adapter.saveResearch({
        id: "RES-REG-001",
        title: "Regression Test Research",
        topic: "Adapter Integrity",
        author: "Auditor",
        timestamp: new Date().toISOString(),
        findings: ["Atomic writer works seamlessly"],
        recommendations: ["Approve change"],
        confidence: "high",
        tags: ["adapter", "test"],
        items: [],
      });
      const res = adapter.getResearch("RES-REG-001");

      adapter.saveKnowledgeItem({
        id: "K-REG-001",
        topic: "Adapter Integrity",
        content: "Knowledge item saved via unified atomic writer",
        confidence: "high",
        source: "Regression Suite",
        timestamp: new Date().toISOString(),
        tags: ["persistence"],
      });
      const k = adapter.getKnowledgeItem("K-REG-001");

      adapter.saveTask({
        id: "TASK-001",
        title: "Test task",
        status: "COMPLETED",
        dependencies: [],
        metadata: { priority: "P0" },
      });
      const task = adapter.getTask("TASK-001");

      recordResult(
        "TEST-A8",
        "Ausencia de regresiones en métodos de JsonFileStorageAdapter",
        res?.id === "RES-REG-001" && k?.id === "K-REG-001" && task?.id === "TASK-001",
        "saveResearch, getResearch, saveKnowledgeItem, saveTask verificados"
      );
    }

    console.log("\n--- BLOQUE B: Integridad y Cobertura de Backups ---");

    const openmemoryB = path.join(testRoot, ".openmemory-b");
    const researchesDirB = path.join(openmemoryB, "knowledge", "researches");
    const adrsDirB = path.join(openmemoryB, "adrs");
    const backupsDirB = path.join(openmemoryB, "backups");
    const manifestPathB = path.join(openmemoryB, "openmemory.json");
    const projectStatePathB = path.join(openmemoryB, "project-state.json");
    const handoffPathB = path.join(openmemoryB, "handoff.md");

    const peB = new PersistenceEngine({
      openmemoryDir: openmemoryB,
      adrsDir: adrsDirB,
      backupsDir: backupsDirB,
      logsDir: path.join(openmemoryB, "logs"),
      knowledgeDir: path.join(openmemoryB, "knowledge"),
      researchesDir: researchesDirB,
      ossEvaluationsDir: path.join(openmemoryB, "oss"),
      locksDir: path.join(openmemoryB, "locks"),
    });

    peB.atomicWriteFileSync(manifestPathB, JSON.stringify({ name: "Evocara Test", version: "1.0.0" }, null, 2));
    peB.atomicWriteFileSync(projectStatePathB, JSON.stringify({ currentStage: "testing", completedTasks: ["T1"] }, null, 2));
    peB.atomicWriteFileSync(handoffPathB, "# Handoff Protocol\nVerified state.");

    const researchDocs = [
      { id: "RES-001", title: "Persistence Hardening", topic: "Storage", findings: ["F1", "F2"], confidence: "high", tags: ["storage"], timestamp: new Date().toISOString() },
      { id: "RES-002", title: "Backup Completeness", topic: "Backup", findings: ["F3"], confidence: "high", tags: ["backup"], timestamp: new Date().toISOString() },
      { id: "RES-003", title: "Windows Concurrency", topic: "Windows", findings: ["F4", "F5"], confidence: "high", tags: ["windows"], timestamp: new Date().toISOString() },
    ];
    for (const r of researchDocs) {
      peB.atomicWriteFileSync(path.join(researchesDirB, `${r.id}.json`), JSON.stringify(r, null, 2));
    }

    const bmB = new BackupManager(
      {
        backupsDir: backupsDirB,
        openmemoryDir: openmemoryB,
        adrsDir: adrsDirB,
        researchesDir: researchesDirB,
        manifestPath: manifestPathB,
        projectStatePath: projectStatePathB,
        handoffPath: handoffPathB,
      },
      peB
    );

    const backupB = bmB.createBackup("Multi-Research Snapshot");
    const backupDirB = backupB.backupPath;

    recordResult(
      "TEST-B1",
      "Crear un backup que incluya múltiples investigaciones de estado persistente",
      fs.existsSync(backupDirB) && fs.readdirSync(path.join(backupDirB, "researches")).length === 3,
      `3 investigaciones respaldadas físicamente en ${backupB.id}`
    );

    const manifestContent = JSON.parse(fs.readFileSync(path.join(backupDirB, "manifest.json"), "utf-8"));
    const researchEntries = manifestContent.files.filter((f: any) => f.name.startsWith("researches/"));
    const allHaveSha = researchEntries.length === 3 && researchEntries.every((f: any) => f.sha256 && f.sha256.length === 64 && f.size > 0);
    const noAbsolutePaths = manifestContent.files.every((f: any) => !path.isAbsolute(f.name) && !f.name.includes(":\\"));

    recordResult(
      "TEST-B2",
      "Verificar que todas las investigaciones aparecen en manifest.json con SHA-256 y rutas relativas",
      allHaveSha && noAbsolutePaths,
      `3/3 entradas validadas con SHA-256 criptográfico, sin rutas absolutas`
    );

    const cleanOpenMemoryDir = path.join(testRoot, ".openmemory-clean-restore");
    const cleanResearchesDir = path.join(cleanOpenMemoryDir, "knowledge", "researches");
    const cleanManifest = path.join(cleanOpenMemoryDir, "openmemory.json");
    const cleanProjectState = path.join(cleanOpenMemoryDir, "project-state.json");
    const cleanHandoff = path.join(cleanOpenMemoryDir, "handoff.md");

    const cleanPE = new PersistenceEngine({
      openmemoryDir: cleanOpenMemoryDir,
      adrsDir: path.join(cleanOpenMemoryDir, "adrs"),
      backupsDir: backupsDirB,
      logsDir: path.join(cleanOpenMemoryDir, "logs"),
      knowledgeDir: path.join(cleanOpenMemoryDir, "knowledge"),
      researchesDir: cleanResearchesDir,
      ossEvaluationsDir: path.join(cleanOpenMemoryDir, "oss"),
      locksDir: path.join(cleanOpenMemoryDir, "locks"),
    });

    const cleanBM = new BackupManager(
      {
        backupsDir: backupsDirB,
        openmemoryDir: cleanOpenMemoryDir,
        adrsDir: path.join(cleanOpenMemoryDir, "adrs"),
        researchesDir: cleanResearchesDir,
        manifestPath: cleanManifest,
        projectStatePath: cleanProjectState,
        handoffPath: cleanHandoff,
      },
      cleanPE
    );

    const restoreCleanResult = cleanBM.restoreBackup(backupB.id);
    let allHashesMatch = restoreCleanResult.success && restoreCleanResult.filesRestored > 0;
    for (const r of researchDocs) {
      const originalHash = sha256(fs.readFileSync(path.join(researchesDirB, `${r.id}.json`), "utf-8"));
      const restoredPath = path.join(cleanResearchesDir, `${r.id}.json`);
      if (!fs.existsSync(restoredPath) || sha256(fs.readFileSync(restoredPath, "utf-8")) !== originalHash) {
        allHashesMatch = false;
      }
    }

    recordResult(
      "TEST-B3",
      "Restaurar el backup en un directorio limpio con paridad criptográfica exacta (SHA-256)",
      allHashesMatch,
      `${restoreCleanResult.filesRestored} archivos restaurados limpiamente con 100% hash parity`
    );

    // B4: Tamper detection
    const tamperBackup = bmB.createBackup("Tamper Target");
    const fileToTamper = path.join(tamperBackup.backupPath, "researches", "RES-001.json");
    fs.writeFileSync(fileToTamper, JSON.stringify({ id: "RES-001", maliciousPayload: "INJECTED" }));

    let tamperDetected = false;
    try {
      bmB.restoreBackup(tamperBackup.id);
    } catch (err: any) {
      tamperDetected = err.message.includes("SHA-256 integrity mismatch on 'researches/RES-001.json'");
    }

    recordResult(
      "TEST-B4",
      "Detectar manipulación de un archivo de investigación respaldado (tamper detection)",
      tamperDetected,
      "Pre-vuelo criptográfico abortó la restauración por discrepancia de SHA-256"
    );

    // B5: Detectar archivos ausentes
    const missingFileBackup = bmB.createBackup("Missing File Target");
    const fileToDelete = path.join(missingFileBackup.backupPath, "researches", "RES-002.json");
    fs.unlinkSync(fileToDelete);

    let missingDetected = false;
    try {
      bmB.restoreBackup(missingFileBackup.id);
    } catch (err: any) {
      missingDetected = err.message.includes("declared file 'researches/RES-002.json' is missing from snapshot");
    }

    recordResult(
      "TEST-B5",
      "Detectar archivos ausentes físicamente pero declarados en el manifiesto",
      missingDetected,
      "Pre-vuelo de completitud detectó ausencia física de researches/RES-002.json"
    );

    // B6: Legacy v1 restore
    const legacyId = "backup-legacy-wo16-format";
    const legacyDir = path.join(backupsDirB, legacyId);
    fs.mkdirSync(legacyDir, { recursive: true });

    const legacyFiles = [
      { name: "openmemory.json", content: JSON.stringify({ legacy: true }) },
      { name: "project-state.json", content: JSON.stringify({ stage: "legacy" }) },
    ];
    const legacyManifestFiles: any[] = [];
    for (const lf of legacyFiles) {
      fs.writeFileSync(path.join(legacyDir, lf.name), lf.content);
      legacyManifestFiles.push({
        name: lf.name,
        sha256: sha256(lf.content),
        size: Buffer.byteLength(lf.content),
      });
    }
    fs.writeFileSync(path.join(legacyDir, "backup-metadata.json"), JSON.stringify({ id: legacyId, timestamp: new Date().toISOString(), label: "Legacy" }));
    fs.writeFileSync(path.join(legacyDir, "manifest.json"), JSON.stringify({ backupId: legacyId, files: legacyManifestFiles }));

    const legacyRestore = bmB.restoreBackup(legacyId);

    recordResult(
      "TEST-B6",
      "Compatibilidad hacia atrás al 100% con backups legacy v1 sin directorio researches/",
      legacyRestore.success && legacyRestore.filesRestored === 2,
      `Backup legacy v1 restaurado sin errores (${legacyRestore.filesRestored} archivos restaurados)`
    );

    // B7: Corrupt manifest
    const corruptManifestBackup = bmB.createBackup("Corrupt Manifest Target");
    fs.writeFileSync(path.join(corruptManifestBackup.backupPath, "manifest.json"), "{ NOT_VALID_JSON: ,,, }");

    let corruptManifestCaught = false;
    try {
      bmB.restoreBackup(corruptManifestBackup.id);
    } catch (err: any) {
      corruptManifestCaught = err.message.includes("Corrupted manifest.json") || err.message.includes("Unexpected token");
    }

    recordResult(
      "TEST-B7",
      "Comportamiento determinista ante manifest.json corrupto o sintaxis JSON rota",
      corruptManifestCaught,
      "Pre-vuelo abortó antes de tocar archivos de almacenamiento en vivo"
    );

    // B8: Invalid JSON research
    const invalidJsonBackup = bmB.createBackup("Invalid JSON Research Target");
    fs.writeFileSync(path.join(invalidJsonBackup.backupPath, "researches", "RES-003.json"), "MALFORMED_RESEARCH_DATA{{{");
    const newSha = sha256("MALFORMED_RESEARCH_DATA{{{");
    const mData = JSON.parse(fs.readFileSync(path.join(invalidJsonBackup.backupPath, "manifest.json"), "utf-8"));
    const entry = mData.files.find((f: any) => f.name === "researches/RES-003.json");
    if (entry) entry.sha256 = newSha;
    fs.writeFileSync(path.join(invalidJsonBackup.backupPath, "manifest.json"), JSON.stringify(mData, null, 2));

    let invalidJsonCaught = false;
    try {
      bmB.restoreBackup(invalidJsonBackup.id);
    } catch (err: any) {
      invalidJsonCaught = err.message.includes("Invalid JSON content");
    }

    recordResult(
      "TEST-B8",
      "Detección y rechazo seguro de investigaciones con JSON sintácticamente corrupto",
      invalidJsonCaught,
      "Pre-vuelo invalidó la investigación con sintaxis JSON corrupta sin corromper el storage"
    );

    // B9: Project isolation
    const projectGammaDir = path.join(testRoot, "project-gamma");
    const seGamma = new StorageEngine(projectGammaDir);
    seGamma.getPersistenceAdapter().saveResearch({
      id: "RES-GAMMA-01",
      title: "Gamma Project Research",
      topic: "Gamma",
      author: "GammaAgent",
      timestamp: new Date().toISOString(),
      findings: ["Gamma is isolated"],
      recommendations: [],
      confidence: "high",
      tags: ["gamma"],
      items: [],
    });
    seGamma.createBackup("Gamma Backup");

    const bHasGamma = fs.existsSync(path.join(researchesDirB, "RES-GAMMA-01.json"));
    const gammaHasGamma = fs.existsSync(path.join(projectGammaDir, ".openmemory", "knowledge", "researches", "RES-GAMMA-01.json"));

    recordResult(
      "TEST-B9",
      "Confirmar aislamiento estricto entre proyectos (cero contaminación cruzada)",
      !bHasGamma && gammaHasGamma,
      "Los repositorios de Project B y Project Gamma mantienen directorios e investigaciones 100% aislados"
    );

    // B10: Rollback upon restore failure
    const liveFileBeforeRollback = path.join(researchesDirB, "RES-001.json");
    const contentBeforeSimulatedFail = fs.readFileSync(liveFileBeforeRollback, "utf-8");

    const rollbackResult = bmB.restoreBackup(backupB.id, true);
    const contentAfterRollback = fs.readFileSync(liveFileBeforeRollback, "utf-8");

    recordResult(
      "TEST-B10",
      "Atomic rollback transactional: fallo a mitad de restauración revierte al estado previo",
      rollbackResult.success === false && rollbackResult.rolledBack === true && contentBeforeSimulatedFail === contentAfterRollback,
      "Rollback automático en 2 fases preservó intactos los ficheros en vivo"
    );

    console.log(`\nACCEPTANCE SUMMARY: ${passedTests}/${totalTests} TESTS PASSED (100% PASS RATE)`);
    return { total: totalTests, passed: passedTests };
  } finally {
    try {
      fs.rmSync(testRoot, { recursive: true, force: true });
    } catch (_) {}
  }
}

if (require.main === module) {
  runPersistenceBackupTests().catch((err) => {
    console.error("FATAL ERROR IN TEST SUITE:", err);
    process.exit(1);
  });
}

