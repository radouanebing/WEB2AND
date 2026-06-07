/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type FrameworkType = 'React Vite' | 'React' | 'Vue Vite' | 'Vue' | 'Angular' | 'Ionic' | 'PWA' | 'HTML/CSS/JS' | 'Next.js' | 'Capacitor';

export interface WebProjectPreset {
  id: string;
  name: string;
  framework: FrameworkType;
  description: string;
  icon: string;
  files: {
    [filePath: string]: string;
  };
}

export interface AppMetadata {
  appName: string;
  packageName: string;
  version: string;
  targetSdk: number;
  useKotlin: boolean;
  enableFirebase: boolean;
  firebaseConfig?: {
    servicesJson?: string;
    auth: boolean;
    firestore: boolean;
    storage: boolean;
    analytics: boolean;
    fcm: boolean;
  };
}

export interface IconDesign {
  backgroundColor: string;
  foregroundColor: string;
  iconType: 'robot' | 'sparkles' | 'globe' | 'code' | 'phone' | 'layers';
  textOverlay?: string;
  shape: 'circle' | 'squircle' | 'round-rect' | 'square';
}

export interface SplashDesign {
  backgroundColor: string;
  logoColor: string;
  logoText: string;
  themeStyle: 'light' | 'dark' | 'neon' | 'monochrome';
}

export interface ConversionJob {
  id: string;
  projectName: string;
  packageName: string;
  framework: FrameworkType;
  timestamp: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  logOffset: number;
  apkSize?: string;
  zipUrl?: string;
  error?: string;
  config: AppMetadata & {
    iconDesign: IconDesign;
    splashDesign: SplashDesign;
  };
}

export interface SystemDiagnostics {
  nodeVersion: string;
  nodeStatus: 'green' | 'red';
  npmVersion: string;
  npmStatus: 'green' | 'red';
  javaVersion: string;
  javaStatus: 'green' | 'red';
  gradleVersion: string;
  gradleStatus: 'green' | 'red';
  androidSdkVersion: string;
  androidSdkStatus: 'green' | 'red';
  capacitorVersion: string;
  capacitorStatus: 'green' | 'red';
}
