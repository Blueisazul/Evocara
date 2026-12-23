export interface Migration {
  version: number;
  name: string;
  checksum: string;
  up: (db: any) => void;
  down?: (db: any) => void;
}

export interface AppliedMigration {
  version: number;
  name: string;
  applied_at: string;
  checksum: string;
}

