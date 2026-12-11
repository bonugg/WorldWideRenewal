# 탐험 장비

| 로컬 파일 | 원본과 제작자 |
| --- | --- |
| `apollo-lm.glb` | [Apollo Lunar Module](https://science.nasa.gov/3d-resources/apollo-lunar-module/), NASA / Michael D. Carbajal |
| `z2-suit.glb` | [Z2 Spacesuit](https://science.nasa.gov/3d-resources/z2-spacesuit/), NASA / Langley Research Center / Advanced Concepts Lab |

[NASA 3D Resources의 원본 GLB](https://github.com/nasa/NASA-3D-Resources/tree/11ebb4ee043715aefbba6aeec8a61746fad67fa7/3D%20Models)를 glTF Transform으로 가공했다. 착륙선의 애니메이션을 제거하고 정적인 메시를 재결합했다. 기하 데이터를 양자화하고 색상·노멀·반사 텍스처를 WebP로 최적화해 두 파일 모두 추가 디코더 다운로드 없이 표시한다.

형상과 재질의 출처 및 이용 조건은 [NASA 미디어 이용 지침](https://www.nasa.gov/nasa-brand-center/images-and-media/)을 따른다. 두 장비의 조합, 축척 및 행성 간 비행은 Sol Atlas의 게임 설정이다.

착륙선 하강단의 금색 단열재와 상부 외판은 아폴로 11호 사진 [AS11-40-5868](https://eol.jsc.nasa.gov/SearchPhotos/photo.pl?mission=AS11&roll=40&frame=5868) 및 [AS11-40-5927](https://eol.jsc.nasa.gov/SearchPhotos/photo.pl?mission=AS11&roll=40&frame=5927)에서 잘라낸 영역을 사용한다. 사진을 반복할 수 있는 재질로 가공하고 모델 좌표에 맞춰 UV와 반사율을 조정했다. 사진 제공 NASA / Johnson Space Center.
