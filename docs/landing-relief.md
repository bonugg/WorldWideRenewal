# 착륙지 고도 자료

수성과 금성의 착륙 장면은 USGS Astrogeology의 전 지구 고도 래스터 일부를 사용한다. 입력은 각각 [Mercury MESSENGER Global DEM 665m](https://astrogeology.usgs.gov/search/map/mercury_messenger_global_dem_665m)와 [Venus Magellan Global Topography 4641m](https://astrogeology.usgs.gov/search/map/venus_magellan_global_topography_4641m)이다.

| 천체 | GeoTIFF 원본 | 0부터 센 시작 열·행 | 창 크기 |
| --- | --- | --- | --- |
| 수성 | Mercury_Messenger_USGS_DEM_Global_665m_v2.tif | 22244, 7906 | 58 × 58픽셀 |
| 금성 | Venus_Magellan_Topography_Global_4641m_v02.tif | 2541, 1972 | 61 × 61픽셀 |

창을 97 × 97로 선형 보간한 뒤 유효 고도의 1~99백분위 범위를 0~255로 정규화했다. 행 우선으로 배열한 8비트 값을 Base64로 저장한 파일이 `src/widgets/space-expedition/model/landing-relief.json`이다. 장면에서 중심 높이를 빼고 300m 정사각형에 맞춰 배치한다. 중심에서 36m 이내는 평평하게 하고 72m까지 원래 기복으로 부드럽게 연결한다. 게임에서 보이는 고도, 수평 거리, 자갈 크기와 조명은 실제 착륙지 측량값이 아니다.
