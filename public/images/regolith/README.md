# 착륙지 근경 재질

원본은 Poly Haven의 [Gravel Ground 01](https://polyhaven.com/a/gravel_ground_01)이다. 지구에서 촬영한 자갈 표면을 지구·금성·수성의 공통 근경 재질로 사용한다. [CC0 이용 조건](https://polyhaven.com/license)

- [원본 확산색 지도](https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/gravel_ground_01/gravel_ground_01_diff_1k.jpg)
- [원본 OpenGL 노멀 지도](https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/gravel_ground_01/gravel_ground_01_nor_gl_1k.jpg)

각 1024 × 1024 원본의 서로 다른 부분을 같은 좌표로 샘플링하고 경계를 블렌딩해 2048 × 2048 반복 타일을 제작했다. 색상 지도는 회색조로 변환해 행성별로 착색하고, 블렌딩한 노멀은 정규화했다. 두 결과물은 WebP로 압축해 앱과 함께 제공한다.

## 화성

화성의 발밑은 퍼서비어런스가 촬영한 [PIA24663](https://science.nasa.gov/photojournal/mastcam-zs-360-degree-view-of-van-zyl-overlook/)의 실제 토양 사진을 사용한다. NASA/JPL-Caltech/ASU/MSSS 제공. 23265 × 5165 원본에서 하단 우측 토양 영역을 추출해 1024 × 1024로 변환하고 경계를 블렌딩했다. 입자 명암에서 저주파 성분을 뺀 보조 지도로 표면 굴곡을 근사했다.
