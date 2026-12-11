export type Country = {
  code: string;
  name: string;
  city: string;
  lat: number;
  lng: number;
};

// Locations used by the original Earth scene, including New York for the US.
export const countries: readonly Country[] = [
  { code: "KR", name: "대한민국", city: "서울", lat: 37.541, lng: 126.986 },
  { code: "US", name: "미국", city: "뉴욕", lat: 40.60857, lng: -74.01559 },
  { code: "CA", name: "캐나다", city: "오타와", lat: 45.42153, lng: -75.69719 },
  { code: "JP", name: "일본", city: "도쿄", lat: 35.652832, lng: 139.839478 },
  { code: "CN", name: "중국", city: "베이징", lat: 39.90469, lng: 116.40717 },
  { code: "PH", name: "필리핀", city: "마닐라", lat: 14.609053, lng: 121.022256 },
  { code: "RU", name: "러시아", city: "모스크바", lat: 55.755825, lng: 37.617298 },
  { code: "AU", name: "호주", city: "캔버라", lat: -35.2809, lng: 149.13 },
  { code: "IT", name: "이탈리아", city: "로마", lat: 41.902782, lng: 12.496366 },
];
