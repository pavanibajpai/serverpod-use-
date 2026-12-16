import type { GuideStep, OsPlatform } from '../data/hackathonGuide';

export type SpyFieldType = 'String' | 'int' | 'double' | 'bool' | 'DateTime';

export interface SpyField {
  id: string;
  name: string;
  type: SpyFieldType;
  optional: boolean;
}

export interface SpyModelSpec {
  className: string;
  tableName: string;
  persistInDb: boolean;
  fields: SpyField[];
}

export interface ProgressStats {
  completed: number;
  total: number;
  percentage: number;
  perStep: Record<string, { completed: number; total: number }>;
}

const DART_RESERVED_KEYWORDS = new Set([
  'class',
  'enum',
  'extends',
  'with',
  'implements',
  'return',
  'void',
  'var',
  'final',
  'const',
  'if',
  'else',
  'for',
  'while',
  'switch',
  'case',
  'default',
  'import',
  'export',
  'async',
  'await',
  'true',
  'false',
  'null',
]);

export function validateProjectName(raw: string): { valid: boolean; error?: string } {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: false, error: 'Project name is required (e.g. my_app).' };
  }
  if (trimmed.length < 2) {
    return { valid: false, error: 'Use at least 2 characters.' };
  }
  if (!/^[a-z][a-z0-9_]*$/.test(trimmed)) {
    return {
      valid: false,
      error: 'Use lowercase snake_case starting with a letter (letters, digits, underscores only).',
    };
  }
  if (DART_RESERVED_KEYWORDS.has(trimmed)) {
    return { valid: false, error: `"${trimmed}" is a reserved Dart keyword.` };
  }
  return { valid: true };
}

export function validateFieldName(raw: string): { valid: boolean; error?: string } {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: false, error: 'Field name cannot be empty.' };
  }
  if (!/^[a-z][a-zA-Z0-9_]*$/.test(trimmed)) {
    return {
      valid: false,
      error: 'Start with a lowercase letter and use letters, digits, or underscores.',
    };
  }
  if (trimmed === 'id') {
    return { valid: false, error: 'The id column is managed automatically by Serverpod tables.' };
  }
  if (DART_RESERVED_KEYWORDS.has(trimmed)) {
    return { valid: false, error: `"${trimmed}" is a reserved Dart keyword.` };
  }
  return { valid: true };
}

export function validateCloudUrl(raw: string): {
  valid: boolean;
  normalized: string;
  error?: string;
} {
  const trimmed = raw.trim();
  if (!trimmed) {
    return {
      valid: false,
      normalized: '',
      error: 'Enter your Serverpod Cloud server URL (e.g. https://my-app.serverpod.space/).',
    };
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return {
        valid: false,
        normalized: trimmed,
        error: 'URL must start with https:// or http://.',
      };
    }
    const normalized = trimmed.endsWith('/') ? trimmed : `${trimmed}/`;
    return { valid: true, normalized };
  } catch {
    return {
      valid: false,
      normalized: trimmed,
      error: 'Enter a valid URL such as https://my-app.serverpod.space/.',
    };
  }
}

export function interpolateCommand(template: string, projectName: string): string {
  const safeName = projectName.trim() || 'my_app';
  return template.replaceAll('{projectName}', safeName);
}

export function getDartGlobalBinPathHint(os: OsPlatform): {
  path: string;
  command: string;
} {
  if (os === 'windows') {
    return {
      path: '%LOCALAPPDATA%\\Pub\\Cache\\bin',
      command: '$env:Path += ";$env:LOCALAPPDATA\\Pub\\Cache\\bin"',
    };
  }
  return {
    path: '$HOME/.pub-cache/bin',
    command: 'export PATH="$PATH":"$HOME/.pub-cache/bin"',
  };
}

export function toSnakeCase(input: string): string {
  return input
    .trim()
    .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
    .replace(/[^a-zA-Z0-9_]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .toLowerCase();
}

export function toPascalCase(input: string): string {
  const parts = input
    .trim()
    .replace(/[^a-zA-Z0-9_]+/g, '_')
    .split('_')
    .filter(Boolean);
  if (parts.length === 0) return 'Item';
  return parts
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join('');
}

export function generateSpyYaml(spec: SpyModelSpec): string {
  const className = toPascalCase(spec.className);
  const tableLine = spec.persistInDb
    ? `table: ${toSnakeCase(spec.tableName || className)}\n`
    : '';
  const fieldLines = spec.fields.map((f) => {
    const suffix = f.optional ? '?' : '';
    return `  ${f.name}: ${f.type}${suffix}`;
  });

  return `class: ${className}\n${tableLine}fields:\n${fieldLines.join('\n')}\n`;
}

export function generateEndpointDart(
  spec: SpyModelSpec,
  endpointNameRaw: string,
  methodNameRaw: string,
): string {
  const className = toPascalCase(spec.className);
  const endpointBase = toPascalCase(endpointNameRaw || className);
  const endpointClass = endpointBase.endsWith('Endpoint')
    ? endpointBase
    : `${endpointBase}Endpoint`;
  const methodName = methodNameRaw.trim() || 'saveItem';
  const paramVar = className.charAt(0).toLowerCase() + className.slice(1);

  if (spec.persistInDb) {
    return `import 'package:serverpod/serverpod.dart';
import '../generated/protocol.dart';

class ${endpointClass} extends Endpoint {
  Future<${className}> ${methodName}(Session session, ${className} ${paramVar}) async {
    return await ${className}.db.insertRow(session, ${paramVar});
  }

  Future<List<${className}>> list${className}s(Session session) async {
    return await ${className}.db.find(
      session,
      orderBy: (t) => t.id,
      orderDescending: true,
    );
  }
}
`;
  }

  return `import 'package:serverpod/serverpod.dart';
import '../generated/protocol.dart';

class ${endpointClass} extends Endpoint {
  Future<${className}> ${methodName}(Session session, ${className} ${paramVar}) async {
    return ${paramVar};
  }
}
`;
}

export function generateFlutterCallDart(
  projectName: string,
  spec: SpyModelSpec,
  endpointNameRaw: string,
  methodNameRaw: string,
  serverUrlRaw: string,
): string {
  const safeProject = projectName.trim() || 'my_app';
  const className = toPascalCase(spec.className);
  const endpointVar = (endpointNameRaw.trim() || className)
    .replace(/Endpoint$/i, '');
  const endpointClientProp =
    endpointVar.charAt(0).toLowerCase() + endpointVar.slice(1);
  const methodName = methodNameRaw.trim() || 'saveItem';
  const urlCheck = validateCloudUrl(serverUrlRaw);
  const clientUrl = urlCheck.valid ? urlCheck.normalized : 'http://localhost:8080/';

  const sampleArgs = spec.fields
    .filter((f) => !f.optional)
    .map((f) => {
      switch (f.type) {
        case 'String':
          return `  ${f.name}: 'Sample ${f.name}',`;
        case 'int':
          return `  ${f.name}: 1,`;
        case 'double':
          return `  ${f.name}: 1.0,`;
        case 'bool':
          return `  ${f.name}: true,`;
        case 'DateTime':
          return `  ${f.name}: DateTime.now(),`;
      }
    })
    .join('\n');

  const listCall = spec.persistInDb
    ? `\n// Fetch persisted rows:\nfinal items = await client.${endpointClientProp}.list${className}s();`
    : '';

  return `import 'package:${safeProject}_client/${safeProject}_client.dart';

final client = Client('${clientUrl}');

final payload = ${className}(
${sampleArgs}
);

final saved = await client.${endpointClientProp}.${methodName}(payload);${listCall}
`;
}

export function calculateProgress(
  steps: GuideStep[],
  checkedIds: Record<string, boolean>,
): ProgressStats {
  let completed = 0;
  let total = 0;
  const perStep: Record<string, { completed: number; total: number }> = {};

  for (const step of steps) {
    let stepCompleted = 0;
    for (const item of step.checklist) {
      total += 1;
      if (checkedIds[item.id]) {
        completed += 1;
        stepCompleted += 1;
      }
    }
    perStep[step.id] = {
      completed: stepCompleted,
      total: step.checklist.length,
    };
  }

  return {
    completed,
    total,
    percentage: total === 0 ? 0 : Math.round((completed / total) * 100),
    perStep,
  };
}
