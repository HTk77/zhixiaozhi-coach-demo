import { Suspense } from 'react';
import { DemoEntry } from '../../src/components/demo-app';

export default function DemoPage() {
  return <Suspense fallback={<main className="loading-screen"><span className="brand-square">Z</span><p>正在加载演示环境…</p></main>}><DemoEntry /></Suspense>;
}
