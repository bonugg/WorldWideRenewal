import Link from "next/link";

export default function CreditsPage() {
  return (
    <main className="h-svh overflow-y-auto bg-surface px-6 py-10 text-white">
      <article className="mx-auto max-w-2xl space-y-7 leading-relaxed [&_a]:text-accent [&_a]:underline [&_h2]:mb-2 [&_h2]:text-xl">
        <Link href="/">항해 지도로</Link>
        <h1 className="mt-6 text-3xl">탐험 영상 출처</h1>
        <section>
          <h2>밤하늘과 행성</h2>
          <p>우주 배경은 ESO/S. Brunier의 은하수 전천 사진이며, 여덟 행성에는 Solar System Scope의 관측 자료 기반 지도를 입혔습니다. 금성의 궤도에서는 구름층이 보입니다. 두 자료는 CC BY 4.0으로 제공되며, 은하수 사진은 로컬 표시용으로 축소·압축했습니다.</p>
          <p><a href="https://www.eso.org/public/images/eso0932a/">ESO/S. Brunier</a> · <a href="https://www.solarsystemscope.com/textures/">Solar System Scope</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></p>
        </section>
        <section>
          <h2>착륙지에서 보이는 풍경</h2>
          <p>화성의 지평선은 퍼서비어런스가 예제로 충돌구에서 촬영한 사진 모자이크입니다. 지구는 Sergej Majboroda가 촬영한 가을 들판을 사용합니다. 원본 사진은 탐사 카메라의 전천 배경에 맞춰 변환했습니다.</p>
          <p><a href="https://science.nasa.gov/photojournal/mastcam-zs-360-degree-view-of-van-zyl-overlook/">화성 · NASA/JPL-Caltech/ASU/MSSS</a> · <a href="https://polyhaven.com/a/autumn_field">지구 · Poly Haven (CC0)</a> · <a href="/images/surface-sky/CREDITS.md">파노라마 가공 내역</a></p>
          <p className="mt-3">수성과 금성은 USGS가 제공하는 MESSENGER 및 마젤란 고도 자료 일부를 3D 지형으로 재구성했습니다. 보행 구역은 평탄하게 조정했고, 높이와 거리는 게임 축척을 적용했습니다. 화성의 발밑은 로버 사진에서 추출한 토양 재질이며, 다른 착륙지의 자갈은 Poly Haven의 지상 촬영 재질을 착색했습니다.</p>
          <p><a href="https://astrogeology.usgs.gov/search/map/mercury_messenger_global_dem_665m">수성 고도 자료</a> · <a href="https://astrogeology.usgs.gov/search/map/venus_magellan_global_topography_4641m">금성 고도 자료</a> · <a href="https://polyhaven.com/a/gravel_ground_01">자갈 재질 · Poly Haven (CC0)</a></p>
        </section>
        <section>
          <h2>우주선과 우주복</h2>
          <p>NASA의 아폴로 달 착륙선과 Z-2 우주복 모델을 사용했습니다. 착륙선의 금색 단열재와 상부 외판에는 아폴로 11호 현장 사진의 일부를 재질로 적용했습니다.</p>
          <p><a href="https://science.nasa.gov/3d-resources/apollo-lunar-module/">착륙선 · NASA/Michael D. Carbajal</a> · <a href="https://science.nasa.gov/3d-resources/z2-spacesuit/">우주복 · NASA/LaRC/Advanced Concepts Lab</a> · <a href="/models/CREDITS.md">원본 사진과 가공 내역</a></p>
        </section>
      </article>
    </main>
  );
}
