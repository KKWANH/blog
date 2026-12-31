---
title: 노광
subtitle: 마스크에 그린 회로 무늬를 빛으로 웨이퍼에 옮기는 공정입니다. 순서, 해상도, EUV, 장비 회사를 정리했습니다.
lang: ko
updated: 2026-12-31
showToc: true
draft: true
---

노광(lithography)은 마스크에 그려진 회로 무늬를 빛으로 웨이퍼 위의 감광막에 옮기는 공정입니다. 칩에 만들 수 있는 가장 작은 무늬의 크기가 주로 이 단계에서 정해집니다. 칩은 여러 층을 쌓아 만들기 때문에 노광도 층마다 반복합니다.<sup>1</sup>

노광이 끝나도 웨이퍼에 회로가 새겨진 것은 아닙니다. 감광막에 무늬가 생겼을 뿐이고, 그 무늬대로 아래층을 깎는 일은 식각이 합니다.

- 앞 단계에서 받는 것: 표면에 박막을 입힌 웨이퍼
- 다음 단계로 넘기는 것: 회로 무늬대로 감광막이 남은 웨이퍼. 다음은 [식각](/notes/semiconductor/process/etch)입니다.

## 공정 순서

```drawing
litho
```

1. **감광액 도포**: 웨이퍼를 회전시키면서 감광액(photoresist, PR)을 떨어뜨려 얇고 고르게 폅니다. 뒷면과 가장자리에 묻은 감광액은 제거합니다.<sup>2</sup>
2. **굽기**: 오븐에서 가열해 감광막에 남은 용매를 날립니다.<sup>2</sup>
3. **정렬**: 웨이퍼에 있는 정렬 표시(alignment mark)를 읽어 이전 층과 위치를 맞춥니다.<sup>2</sup>
4. **노광**: 마스크를 통과한 빛을 렌즈로 축소해 감광막에 비춥니다. 웨이퍼 전체를 한 번에 찍지 못하므로 한 구역을 찍고 옮겨 다음 구역을 찍습니다.<sup>1</sup>
5. **노광 후 굽기(PEB)**: 다시 가열합니다.<sup>2</sup>
6. **현상과 헹굼**: 현상액으로 녹기 쉬운 부분을 제거하면 무늬가 드러납니다.<sup>2</sup>
7. **측정**: 이전 층과 어긋난 정도(오버레이)와 선폭을 잽니다. 기준을 벗어나면 감광막을 벗기고 다시 할 수 있습니다. 아직 아래층을 깎지 않았기 때문입니다.

도포와 굽기, 현상은 트랙(coater/developer)이라는 장비가 맡고, 정렬과 노광은 노광 장비가 맡습니다. 두 장비는 보통 나란히 연결해서 씁니다.

## 감광막

감광막은 빛을 받으면 현상액에 녹는 성질이 변하는 재료입니다.

<div class="table"><table><thead><tr><th></th><th>양성(positive)</th><th>음성(negative)</th></tr></thead><tbody><tr><td>빛을 받은 부분</td><td>현상할 때 제거됨</td><td>굳어서 남음</td></tr><tr><td>장점</td><td>미세한 무늬에 유리함</td><td>값이 싸고 식각에 잘 견딤</td></tr><tr><td>단점</td><td>상대적으로 비쌈</td><td>현상액을 흡수해 부풀 수 있음</td></tr></tbody></table></div>

미세한 층에는 보통 양성을 씁니다.<sup>2</sup> 감광막 아래에는 빛의 반사를 줄이는 반사 방지막(BARC)을 깝니다. ArF 액침 노광에서는 감광막 위에 물이 스며들지 않게 하는 막(TARC)을 더하기도 합니다.<sup>2</sup>

## 해상도

노광 장비가 그릴 수 있는 가장 작은 크기를 임계 치수(CD, critical dimension)라고 합니다. 다음 식으로 구합니다.<sup>3</sup>

> CD = k1 × λ ÷ NA

- **λ**: 빛의 파장입니다. 짧을수록 작은 무늬를 그립니다.
- **NA**: 개구수(numerical aperture)입니다. 렌즈가 빛을 모으는 각도와 관련된 값으로, 클수록 작은 무늬를 그립니다.
- **k1**: 조명 방식, 마스크, 감광막 등 공정 조건에 따라 달라지는 계수입니다. 한 번의 노광에서 물리적인 하한은 0.25입니다.<sup>3</sup>

장비 회사가 공개한 해상도를 이 식에 넣어 k1을 계산하면 아래와 같습니다. 마지막 두 열이 직접 계산한 값입니다.<sup>4, 5, 6</sup>

<div class="table"><table><thead><tr><th>방식</th><th>파장</th><th>NA</th><th>해상도</th><th>k1</th><th>k1이 0.25일 때</th></tr></thead><tbody><tr><td>ArF 액침</td><td>193nm</td><td>1.35</td><td>38nm</td><td>0.27</td><td>36nm</td></tr><tr><td>EUV</td><td>13.5nm</td><td>0.33</td><td>13nm</td><td>0.32</td><td>10nm</td></tr><tr><td>High-NA EUV</td><td>13.5nm</td><td>0.55</td><td>8nm</td><td>0.33</td><td>6nm</td></tr></tbody></table></div>

ArF 액침의 해상도 38nm는 이론적 한계인 36nm에 거의 닿아 있습니다. 더 작은 무늬를 만들려면 여러 번 나누어 찍거나 파장이 더 짧은 빛을 써야 합니다.

NA를 키우면 단점도 생깁니다. 초점이 맞는 깊이(DOF, depth of focus)가 얕아져서 웨이퍼 표면의 높이 차이와 감광막 두께를 더 엄격하게 관리해야 합니다.

## 광원과 렌즈

```chart
{"title": "노광에 쓰는 빛의 파장", "unit": "nm", "source": "ASML, Light & lasers", "rows": [["g선(수은등)", 436], ["i선(수은등)", 365], ["KrF 레이저", 248], ["ArF 레이저", 193], ["EUV", 13.5]]}
```

파장이 248nm나 193nm인 빛을 쓰는 방식을 묶어 DUV(심자외선)라고 부릅니다.

### 액침 노광

렌즈와 웨이퍼 사이가 공기이면 NA가 1을 넘을 수 없습니다. 액침(immersion) 노광은 이 사이를 물로 채워 NA를 1.35까지 높인 방식으로, 2003년에 처음 나왔습니다.<sup>4</sup>

### 다중 패터닝

한 번의 노광으로 만들 수 없는 간격을 여러 단계로 나누어 만드는 방법입니다. 액침 노광 한 번으로 만들 수 있는 최소 간격(pitch)은 76nm 정도입니다.<sup>7</sup>

<div class="table"><table><thead><tr><th>방식</th><th>방법</th><th>간격</th></tr></thead><tbody><tr><td>LELE</td><td>무늬를 둘로 나누어 노광과 식각을 두 번 반복</td><td>절반. 두 무늬의 정렬 오차가 문제</td></tr><tr><td>SADP</td><td>먼저 만든 무늬의 옆면에 막을 붙이고 원래 무늬를 제거</td><td>절반. 약 38nm</td></tr><tr><td>SAQP</td><td>SADP를 두 번 반복</td><td>4분의 1. 약 19nm</td></tr></tbody></table></div>

장비를 바꾸지 않고 더 작은 무늬를 만들 수 있지만 공정 수가 늘어나 시간과 비용이 커집니다.

### EUV

EUV(극자외선)는 파장이 13.5nm입니다. 녹은 주석 방울에 레이저를 쏘아 만듭니다. 지름 25μm 정도의 주석 방울에 레이저를 두 번 쏘는데, 첫 번째 펄스는 방울을 납작하게 만들고 두 번째 펄스는 이를 증발시켜 EUV를 내는 플라스마로 만듭니다. 이 과정을 1초에 5만 번 반복합니다.<sup>8</sup>

EUV는 공기와 유리에 흡수됩니다. 그래서 DUV 장비와 구조가 다릅니다.

- 빛이 지나는 경로를 모두 진공으로 유지합니다.<sup>5</sup>
- 렌즈 대신 100층이 넘는 박막을 쌓은 거울로 빛을 반사해 모읍니다.<sup>4</sup>

### High-NA EUV

파장은 그대로 두고 NA를 0.33에서 0.55로 키운 EUV 장비입니다. 해상도는 13nm에서 8nm로 좋아집니다.<sup>5</sup>

imec은 2021년 글에서 High-NA의 초점 심도가 기존 EUV의 2분의 1에서 3분의 1로 줄어든다고 설명했습니다. 그에 맞춰 감광막을 20nm보다 얇게 만들어야 하고, 막이 얇아지면 전자현미경 영상의 대비가 약해져 선폭 측정도 어려워집니다.<sup>9</sup>

2026년에는 양산에 쓰이기 시작했습니다.

- ASML은 2026년 7월 인텔 18A 공정의 일부 층에 High-NA를 적용한 제품이 대량 생산되고 있다고 발표했습니다. 해당 제품은 코어 울트라 시리즈 3(팬서 레이크)의 일부입니다.<sup>10</sup> 적용한 층은 공개하지 않았습니다.
- 인텔은 2026년 9월, 연구 개발용을 포함해 High-NA로 처리한 웨이퍼가 누적 100만 장을 넘었다고 밝혔습니다.<sup>11</sup>

## 장비 회사

EUV 노광 장비를 만드는 회사는 [ASML](/notes/semiconductor/companies/asml)뿐입니다. ASML은 2006년에 시연용 EUV 장비를 내보냈고 2013년에 첫 생산용 장비인 NXE:3300을 출하했습니다.<sup>5</sup> 광학계는 독일 자이스가 공급합니다.<sup>4</sup>

최신 칩에도 모든 층에 EUV를 쓰지는 않습니다. 무늬가 큰 층에는 더 저렴한 DUV 장비를 씁니다. ASML이 2025년에 판매한 노광 장비 327대 가운데 EUV는 48대입니다.<sup>12</sup>

DUV 장비는 일본의 니콘과 캐논도 만듭니다. 2026년 12월에 각 회사의 제품 목록에서 확인한 내용입니다.<sup>6, 13</sup>

<div class="table"><table><thead><tr><th></th><th>i선</th><th>KrF</th><th>ArF</th><th>ArF 액침</th><th>EUV</th></tr></thead><tbody><tr><td>ASML</td><td>있음</td><td>있음</td><td>있음</td><td>있음</td><td>있음</td></tr><tr><td>니콘</td><td>있음</td><td>있음</td><td>있음</td><td>있음(38nm 이하)</td><td>없음</td></tr><tr><td>캐논</td><td>있음</td><td>있음</td><td>있음</td><td>없음</td><td>없음</td></tr></tbody></table></div>

캐논은 틀을 눌러 무늬를 찍는 나노임프린트 장비도 판매합니다. 최소 선폭은 14nm라고 밝히고 있습니다.<sup>14</sup>

## 출처

1. [The basics of photolithography](https://www.asml.com/en/technology/lithography-principles), ASML, 2026년 12월 31일 확인
2. [Semiconductor Front-End Process Episode 3](https://news.skhynix.com/en/semiconductor-front-end-process-episode-3/), SK hynix Newsroom, 2026년 12월 31일 확인
3. [The Rayleigh criterion](https://www.asml.com/en/technology/lithography-principles/rayleigh-criterion), ASML, 2026년 12월 31일 확인
4. [Lenses & mirrors](https://www.asml.com/en/technology/lithography-principles/lenses-and-mirrors), ASML, 2026년 12월 31일 확인
5. [EUV lithography systems](https://www.asml.com/en/products/euv-lithography-systems), ASML, 2026년 12월 31일 확인
6. [Semiconductor Lithography Systems Lineup](https://www.nikon.com/business/semi/lineup/), Nikon, 2026년 12월 31일 확인
7. [Multiple patterning](https://en.wikipedia.org/wiki/Multiple_patterning), Wikipedia, 2026년 12월 31일 확인
8. [Light & lasers](https://www.asml.com/en/technology/lithography-principles/light-and-lasers), ASML, 2026년 12월 31일 확인
9. [High-NA EUVL: the next major step in lithography](https://www.imec-int.com/en/articles/high-na-euvl-next-major-step-lithography), imec, 2026년 12월 31일 확인
10. [High NA EUV reaches new readiness milestone with first high-volume Logic product](https://uk.finance.yahoo.com/news/high-na-euv-reaches-readiness-050100684.html), ASML 보도자료, 2026년 7월 15일
11. [Intel Foundry and ASML Accelerate Industry Readiness for High-NA EUV](https://www.intel.com/content/www/us/en/newsroom/news/intel-foundry/intel-foundry-asml-accelerate-industry-readiness-for-high-na-euv.html), Intel, 2026년 9월 7일
12. [2025 Annual Report, Financial performance](https://ourbrand.asml.com/m/419103cb23dfeaa4/original/asml-2025-annual-report-financial-performance-section.pdf), ASML, 2026년
13. [Semiconductor Lithography Equipment](https://global.canon/en/product/indtech/semicon/), Canon, 2026년 12월 31일 확인
14. [Canon launches FPA-1200NZ2C](https://global.canon/en/news/2023/20231013.html), Canon, 2023년 10월 13일
