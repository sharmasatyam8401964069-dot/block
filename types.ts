
export enum AppView {
  DASHBOARD = 'DASHBOARD',
  IMAGE_GEN = 'IMAGE_GEN',
  VIDEO_GEN = 'VIDEO_GEN',
  LIVE_CHAT = 'LIVE_CHAT',
  STORY_CRAFT = 'STORY_CRAFT'
}

export interface GeneratedAsset {
  id: string;
  type: 'image' | 'video' | 'text';
  url?: string;
  content?: string;
  prompt: string;
  timestamp: number;
}

export interface GroundingSource {
  title: string;
  uri: string;
}
