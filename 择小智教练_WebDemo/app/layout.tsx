import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '择小智带教 Agent · Web Demo',
  description: '赛事行业新人项目经理带教系统的可交互前端演示。',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="zh-CN"><body>{children}</body></html>;
}
