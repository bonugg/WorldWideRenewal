import Link from "next/link";

export default function NotFound() {
  return (
    <main style={{ padding: "12vh 8vw" }}>
      <p>404</p>
      <h1>페이지를 찾을 수 없습니다</h1>
      <Link href="/" style={{ color: "#ffbd1f" }}>지구본으로 돌아가기</Link>
    </main>
  );
}
