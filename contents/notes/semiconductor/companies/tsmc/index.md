---
title: TSMC
subtitle: 다른 회사가 설계한 칩을 대신 만드는 대만의 파운드리 회사입니다.
lang: ko
updated: 2026-12-31
showToc: true
draft: true
---

TSMC는 고객이 설계한 반도체를 대신 제조하는 파운드리(foundry) 회사입니다. 자기 이름으로 칩을 설계해 팔지 않기 때문에 고객과 경쟁하지 않습니다. 2025년에 고객 534곳의 제품 12,682종을 만들었습니다.<sup>1</sup>

## 기본 정보

<div class="table"><table><tbody><tr><td>본사</td><td>대만 신주</td></tr><tr><td>설립</td><td>1987년, 모리스 창(Morris Chang)</td></tr><tr><td>사업</td><td>반도체 위탁 생산, 첨단 패키징</td></tr><tr><td>생산 능력</td><td>12인치 웨이퍼 환산 1,700만 장 이상(2025년)</td></tr><tr><td>공정 기술</td><td>305종(2025년)</td></tr></tbody></table></div>

## 사업 방식

반도체 회사는 설계와 제조를 모두 하는 종합 반도체 회사(IDM), 설계만 하는 팹리스, 제조만 하는 파운드리로 나눌 수 있습니다. TSMC는 제조만 전문으로 하는 순수 파운드리 모델을 처음 만든 회사입니다.<sup>1</sup> 공장을 짓는 데 큰돈이 들기 때문에 많은 팹리스 회사가 설계에 집중하고 제조는 파운드리에 맡깁니다.

## 최근 실적

<div class="table"><table><thead><tr><th>항목</th><th>2025년 4분기</th><th>2026년 3분기</th></tr></thead><tbody><tr><td>매출</td><td>337.3억 달러</td><td>467.2억 달러</td></tr><tr><td>매출총이익률</td><td>62.3%</td><td>66.4%</td></tr><tr><td>영업이익률</td><td>54.0%</td><td>58.7%</td></tr><tr><td>순이익</td><td>5,057억 대만달러</td><td>7,631억 대만달러</td></tr></tbody></table></div>

2026년 3분기 매출은 미국 달러 기준으로 1년 전보다 41.2% 늘었습니다. 4분기 매출은 523억~543억 달러로 예상했습니다.<sup>2, 3</sup>

```chart
{"title": "공정별 웨이퍼 매출 비중, 2026년 3분기", "unit": "%", "source": "TSMC, 2026년 10월 15일", "rows": [["2nm", 8], ["3nm", 33], ["5nm", 28], ["7nm", 10], ["그 밖의 공정", 21]]}
```

7nm 이하 공정이 웨이퍼 매출의 79%를 차지합니다. 그래프의 "그 밖의 공정"은 100%에서 나머지를 뺀 값입니다.<sup>3</sup>

2026년 설비 투자 예산은 1월에 520억~560억 달러로 발표했습니다.<sup>2</sup>

## 공정 기술

- **N2(2nm)**: 2025년 4분기에 양산을 시작했습니다.<sup>4</sup> 2026년 3분기에는 웨이퍼 매출의 8%를 차지했습니다.<sup>3</sup>
- **A16**: 나노시트 트랜지스터에 후면 전력 배선을 결합한 공정입니다.<sup>4</sup> 양산 시점은 읽은 자료에 나와 있지 않았습니다.

공정 이름의 숫자는 세대를 구분하는 이름이며 실제 회로의 특정 치수를 뜻하지 않습니다.

## 첨단 패키징

TSMC는 칩 제조와 함께 [패키징](/notes/semiconductor/process/packaging)도 합니다.<sup>5</sup>

- **CoWoS**: 프로세서와 HBM을 인터포저 위에 나란히 놓는 2.5D 패키지입니다. S, L, R 세 종류가 있습니다.
- **InFO**: 칩 바깥까지 배선을 넓히는 팬아웃 패키지입니다.
- **SoIC**: 칩을 위아래로 쌓는 3D 적층 기술입니다.

## 경쟁 구도

첨단 파운드리에서는 [삼성전자](/notes/semiconductor/companies/samsung-electronics)와 인텔이 경쟁사입니다. 삼성전자는 2025년 4분기에 1세대 2nm 양산을 시작했다고 발표했습니다.<sup>6</sup> 같은 "2nm"라는 이름을 쓰더라도 회사마다 트랜지스터의 밀도와 성능이 다르므로 이름만으로 비교하기 어렵습니다.

## 출처

1. [Company Profile](https://www.tsmc.com/english/aboutTSMC/company_profile), TSMC, 2026년 12월 31일 확인
2. [4Q25 Quarterly Results](https://investor.tsmc.com/english/quarterly-results/2025/q4), TSMC, 2026년 1월 15일
3. [3Q26 Quarterly Results](https://investor.tsmc.com/english/quarterly-results/2026/q3), TSMC, 2026년 10월 15일
4. [2nm Technology](https://www.tsmc.com/english/dedicatedFoundry/technology/logic/l_2nm), TSMC, 2026년 12월 31일 확인
5. [HPC Wafer Level System Integration](https://www.tsmc.com/english/dedicatedFoundry/technology/platform_HPC_tech_WLSI), TSMC, 2026년 12월 31일 확인
6. [Fourth Quarter and FY 2025 Results](https://news.samsung.com/be/samsung-electronics-announces-fourth-quarter-and-fy-2025-results), Samsung Electronics, 2026년 1월 29일
