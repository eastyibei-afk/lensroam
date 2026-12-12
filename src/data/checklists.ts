export const checklistTemplates = [
  ['证件签证', '护照与签证'], ['证件签证', '旅行保险'], ['衣着防护', '轻便衣物与防晒'],
  ['摄影器材', '相机与镜头'], ['摄影器材', '存储卡与备份'], ['无人机与电池', '无人机与电池'],
  ['药品与杂项', '常用药品'],
] as const

export const defaultChecklist = (tripId: number) =>
  checklistTemplates.map(([category, title]) => ({ tripId, category, title, done: false }))
