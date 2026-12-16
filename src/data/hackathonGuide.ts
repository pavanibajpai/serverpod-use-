export type OsPlatform = 'macos-linux' | 'windows';

export interface GuideLink {
  label: string;
  url: string;
  note: string;
}

export interface GuideCommand {
  id: string;
  label: string;
  command: string;
  workingDir?: string;
  note?: string;
}

export interface GuideCheckItem {
  id: string;
  label: string;
  detail: string;
}

export interface GuideTroubleshooting {
  symptom: string;
  fix: string;
  commandByOs?: Record<OsPlatform, string>;
}

export interface GuideStep {
  id: string;
  number: string;
  title: string;
  shortTitle: string;
  summary: string;
  checklist: GuideCheckItem[];
  commands: GuideCommand[];
  links?: GuideLink[];
  troubleshooting?: GuideTroubleshooting[];
}

export interface RepoNode {
  id: string;
  path: string;
  kind: 'folder' | 'file';
  ownership: 'Hand-authored' | 'Auto-generated' | 'Config';
  summary: string;
  workflowCommand?: string;
  children?: RepoNode[];
}

export const IMPORTANT_LINKS: GuideLink[] = [
  {
    label: 'Serverpod Cloud Console',
    url: 'http://serverpod.dev/to/hackfusion-console',
    note: '30-day free trial for Hackfusion deployment & hosting',
  },
  {
    label: 'Official Quickstart',
    url: 'http://serverpod.dev/to/hackfusion-quickstart',
    note: 'Latest CLI commands and Serverpod project setup guide',
  },
  {
    label: 'Flutter SDK Install',
    url: 'https://docs.flutter.dev/get-started/install',
    note: 'Includes Dart SDK required for both Serverpod and Flutter',
  },
];

export const HACKATHON_STEPS: GuideStep[] = [
  {
    id: 'step-1',
    number: '01',
    title: 'Set Up Your Computer',
    shortTitle: 'Machine Setup',
    summary:
      'Install the core toolchain before creating your hackathon repository: Flutter SDK (which bundles Dart), Docker Desktop for local PostgreSQL and Redis containers, an IDE, and Git.',
    checklist: [
      {
        id: 's1-flutter',
        label: 'Install Flutter SDK (includes Dart)',
        detail: 'Follow the official Flutter install instructions for your OS.',
      },
      {
        id: 's1-docker',
        label: 'Install and launch Docker Desktop',
        detail: 'Docker Desktop must be running in the background for the local database.',
      },
      {
        id: 's1-ide',
        label: 'Configure VS Code or Android Studio',
        detail: 'Install the Dart and Flutter extensions for code completion and debugging.',
      },
      {
        id: 's1-git',
        label: 'Verify Git and GitHub account access',
        detail: 'Needed to share code with your team and commit milestones regularly.',
      },
      {
        id: 's1-doctor',
        label: 'Confirm flutter doctor and docker --version pass',
        detail: 'Ensure no critical toolchain errors remain before installing Serverpod.',
      },
    ],
    commands: [
      {
        id: 'cmd-flutter-doctor',
        label: 'Verify Flutter & Dart installation',
        command: 'flutter doctor',
        note: 'Confirms Flutter, Dart, and connected IDE/simulator tooling.',
      },
      {
        id: 'cmd-docker-version',
        label: 'Verify Docker CLI is available',
        command: 'docker --version',
        note: 'Also verify Docker Desktop is open before starting containers in Step 4.',
      },
    ],
    links: [
      {
        label: 'Flutter Install Guide',
        url: 'https://docs.flutter.dev/get-started/install',
        note: 'Official Flutter SDK & Dart setup',
      },
    ],
    troubleshooting: [
      {
        symptom: 'Docker daemon is not running when checking containers',
        fix: 'Open the Docker Desktop application and wait until the engine status shows ready before running compose commands.',
      },
    ],
  },
  {
    id: 'step-2',
    number: '02',
    title: 'Install Serverpod',
    shortTitle: 'Install CLI',
    summary:
      'Activate the global Serverpod CLI package using Dart pub and verify your shell PATH can resolve the serverpod executable.',
    checklist: [
      {
        id: 's2-activate',
        label: 'Activate serverpod_cli globally via Dart',
        detail: 'Installs the serverpod command into your Dart pub global cache.',
      },
      {
        id: 's2-version',
        label: 'Run serverpod version successfully',
        detail: 'Confirms the CLI binary is reachable from your terminal PATH.',
      },
    ],
    commands: [
      {
        id: 'cmd-activate-serverpod',
        label: 'Install Serverpod CLI globally',
        command: 'dart pub global activate serverpod_cli',
      },
      {
        id: 'cmd-serverpod-version',
        label: 'Verify CLI installation',
        command: 'serverpod version',
      },
    ],
    links: [
      {
        label: 'Quickstart PATH Details',
        url: 'http://serverpod.dev/to/hackfusion-quickstart',
        note: 'Platform-specific PATH troubleshooting if command is not found',
      },
    ],
    troubleshooting: [
      {
        symptom: 'serverpod: command not found',
        fix: 'Add the Dart pub global bin folder to your shell PATH and restart your terminal.',
        commandByOs: {
          'macos-linux': 'export PATH="$PATH":"$HOME/.pub-cache/bin"',
          windows: '$env:Path += ";$env:LOCALAPPDATA\\Pub\\Cache\\bin"',
        },
      },
    ],
  },
  {
    id: 'step-3',
    number: '03',
    title: 'Create Your Project',
    shortTitle: 'Create Project',
    summary:
      'Scaffold a full-stack Serverpod workspace. One command generates three coordinated packages: your Dart backend server, your auto-generated shared client, and your Flutter app.',
    checklist: [
      {
        id: 's3-create',
        label: 'Run serverpod create {projectName}',
        detail: 'Generates {projectName}_server, {projectName}_client, and {projectName}_flutter.',
      },
      {
        id: 's3-repo',
        label: 'Initialize Git repository and push initial commit',
        detail: 'Give teammates immediate access to the clean scaffold.',
      },
    ],
    commands: [
      {
        id: 'cmd-create-project',
        label: 'Scaffold server, client, and Flutter packages',
        command: 'serverpod create {projectName}',
        note: 'Creates {projectName}_server, {projectName}_client, and {projectName}_flutter.',
      },
    ],
    links: [
      {
        label: 'Official Quickstart',
        url: 'http://serverpod.dev/to/hackfusion-quickstart',
        note: 'Reference for the latest Serverpod CLI flags and templates',
      },
    ],
  },
  {
    id: 'step-4',
    number: '04',
    title: 'Run It Locally',
    shortTitle: 'Run Locally',
    summary:
      'Start PostgreSQL and Redis via Docker Compose, launch the Dart backend with database migrations applied, and run the Flutter client in a second terminal.',
    checklist: [
      {
        id: 's4-docker-up',
        label: 'Start PostgreSQL and Redis with Docker Compose',
        detail: 'Run inside {projectName}_server while Docker Desktop is active.',
      },
      {
        id: 's4-server-run',
        label: 'Boot the Dart server with --apply-migrations',
        detail: 'Applies initial schema migrations and starts listening locally.',
      },
      {
        id: 's4-flutter-run',
        label: 'Launch Flutter app in a separate terminal',
        detail: 'Verify the sample app connects to your local Serverpod instance.',
      },
    ],
    commands: [
      {
        id: 'cmd-cd-server',
        label: 'Enter the server package',
        command: 'cd {projectName}_server',
      },
      {
        id: 'cmd-compose-up',
        label: 'Start PostgreSQL & Redis containers',
        command: 'docker compose up --build --detach',
        workingDir: '{projectName}_server',
      },
      {
        id: 'cmd-dart-main',
        label: 'Start the server & apply migrations',
        command: 'dart bin/main.dart --apply-migrations',
        workingDir: '{projectName}_server',
      },
      {
        id: 'cmd-flutter-run',
        label: 'Run the Flutter app (in a new terminal)',
        command: 'cd ../{projectName}_flutter && flutter run',
        workingDir: '{projectName}_flutter',
        note: 'Keep the server terminal running while launching Flutter.',
      },
    ],
    troubleshooting: [
      {
        symptom: 'Database connection refused on server start',
        fix: 'Wait a few seconds after docker compose up so PostgreSQL finishes initializing, then re-run dart bin/main.dart --apply-migrations.',
      },
    ],
  },
  {
    id: 'step-5',
    number: '05',
    title: 'Build Your Idea',
    shortTitle: 'Build & Generate',
    summary:
      'Iterate in a fast typed loop: define .spy.yaml models, write Dart endpoints, regenerate the typed client with serverpod generate, and invoke endpoints directly from Flutter.',
    checklist: [
      {
        id: 's5-models',
        label: 'Define data models in lib/src/models/*.spy.yaml',
        detail: 'Model your domain objects and optional PostgreSQL table mappings.',
      },
      {
        id: 's5-endpoints',
        label: 'Write backend logic in lib/src/endpoints/',
        detail: 'Extend Endpoint and pass Session as the first method argument.',
      },
      {
        id: 's5-generate',
        label: 'Run serverpod generate after every model/endpoint edit',
        detail: 'Keeps {projectName}_client and server serialization synchronized.',
      },
      {
        id: 's5-flutter-call',
        label: 'Call endpoints from Flutter via the generated client',
        detail: 'Use typed client.<endpoint>.<method>(...) calls in your UI.',
      },
      {
        id: 's5-commit',
        label: 'Commit your work to GitHub regularly',
        detail: 'Avoid last-day merge conflicts by pushing incremental working slices.',
      },
    ],
    commands: [
      {
        id: 'cmd-generate',
        label: 'Regenerate models, protocol & Flutter client',
        command: 'serverpod generate',
        workingDir: '{projectName}_server',
        note: 'Run every time you add or modify .spy.yaml models or endpoint signatures.',
      },
      {
        id: 'cmd-create-migration',
        label: 'Create migration after database schema changes',
        command: 'serverpod create-migration',
        workingDir: '{projectName}_server',
        note: 'Run when adding or altering table-backed .spy.yaml models.',
      },
    ],
  },
  {
    id: 'step-6',
    number: '06',
    title: 'Deploy on Serverpod Cloud',
    shortTitle: 'Deploy Cloud',
    summary:
      'Take your hackathon build live using the 30-day free Hackfusion trial on Serverpod Cloud, update your Flutter app server URL, and verify the live build before submitting.',
    checklist: [
      {
        id: 's6-signup',
        label: 'Sign up on Serverpod Cloud (30-day free trial)',
        detail: 'Use the Hackfusion console link to claim your hackathon trial.',
      },
      {
        id: 's6-project',
        label: 'Create a new project in the Serverpod Cloud console',
        detail: 'Follow the console deployment steps and link your server package.',
      },
      {
        id: 's6-deploy',
        label: 'Deploy your server and verify cloud health',
        detail: 'Confirm endpoints and database migrations succeed in the cloud environment.',
      },
      {
        id: 's6-flutter-url',
        label: 'Update Flutter Client URL to the deployed server',
        detail: 'Replace localhost with your live Serverpod Cloud URL in {projectName}_flutter.',
      },
      {
        id: 's6-test-live',
        label: 'Test the live end-to-end app before submitting',
        detail: 'Exercise every core hackathon flow against the deployed backend.',
      },
    ],
    commands: [
      {
        id: 'cmd-flutter-build-check',
        label: 'Run Flutter app against your updated cloud URL',
        command: 'flutter run',
        workingDir: '{projectName}_flutter',
      },
    ],
    links: [
      {
        label: 'Serverpod Cloud Console (30-Day Trial)',
        url: 'http://serverpod.dev/to/hackfusion-console',
        note: 'Sign up, create a cloud project, and follow deployment instructions',
      },
      {
        label: 'Quickstart Deployment Docs',
        url: 'http://serverpod.dev/to/hackfusion-quickstart',
        note: 'Deployment CLI details and environment configuration',
      },
    ],
  },
];

export function buildMonorepoTree(projectName: string): RepoNode[] {
  return [
    {
      id: 'server-root',
      path: `${projectName}_server/`,
      kind: 'folder',
      ownership: 'Hand-authored',
      summary:
        'Your Dart backend package. Houses data models, backend endpoints, PostgreSQL migrations, and Docker Compose services.',
      workflowCommand: `cd ${projectName}_server && dart bin/main.dart --apply-migrations`,
      children: [
        {
          id: 'server-models',
          path: 'lib/src/models/*.spy.yaml',
          kind: 'file',
          ownership: 'Hand-authored',
          summary:
            'Define serializable classes and PostgreSQL-backed tables here using Serverpod YAML definitions.',
          workflowCommand: 'serverpod generate',
        },
        {
          id: 'server-endpoints',
          path: 'lib/src/endpoints/*_endpoint.dart',
          kind: 'file',
          ownership: 'Hand-authored',
          summary:
            'Write RPC endpoints extending Endpoint. Any public method taking Session as its first parameter becomes callable from Flutter.',
          workflowCommand: 'serverpod generate',
        },
        {
          id: 'server-generated',
          path: 'lib/src/generated/',
          kind: 'folder',
          ownership: 'Auto-generated',
          summary:
            'Server-side protocol bindings and ORM helpers generated by serverpod generate. Do not edit manually.',
          workflowCommand: 'serverpod generate',
        },
        {
          id: 'server-docker',
          path: 'docker-compose.yaml',
          kind: 'file',
          ownership: 'Config',
          summary:
            'Spins up local PostgreSQL and Redis containers required for local development.',
          workflowCommand: 'docker compose up --build --detach',
        },
        {
          id: 'server-main',
          path: 'bin/main.dart',
          kind: 'file',
          ownership: 'Config',
          summary: 'Entrypoint that boots the Serverpod server and applies pending migrations.',
          workflowCommand: 'dart bin/main.dart --apply-migrations',
        },
      ],
    },
    {
      id: 'client-root',
      path: `${projectName}_client/`,
      kind: 'folder',
      ownership: 'Auto-generated',
      summary:
        'Auto-generated Dart client library shared by your Flutter app. Rebuilt automatically every time you run serverpod generate.',
      workflowCommand: 'serverpod generate',
      children: [
        {
          id: 'client-protocol',
          path: 'lib/src/protocol/',
          kind: 'folder',
          ownership: 'Auto-generated',
          summary:
            'Typed DTOs, table models, and endpoint client stubs mirrored from your server package.',
          workflowCommand: 'serverpod generate',
        },
      ],
    },
    {
      id: 'flutter-root',
      path: `${projectName}_flutter/`,
      kind: 'folder',
      ownership: 'Hand-authored',
      summary:
        'Your cross-platform Flutter application. Imports the generated client package to talk to your backend with full type safety.',
      workflowCommand: `cd ${projectName}_flutter && flutter run`,
      children: [
        {
          id: 'flutter-main',
          path: 'lib/main.dart',
          kind: 'file',
          ownership: 'Hand-authored',
          summary:
            'Initializes Client(...) with your local or Serverpod Cloud URL and renders your Flutter UI.',
          workflowCommand: 'flutter run',
        },
      ],
    },
  ];
}
