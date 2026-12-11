import Link from "next/link";

export default function NotFound() {
  return (
    <main className="px-[8vw] py-[12vh]">
      <p>404</p>
      <h1>페이지를 찾을 수 없습니다</h1>
      <Link href="/" className="text-accent">항해 지도로 돌아가기</Link>
    </main>
  );
}
