---
title: 웨이퍼
subtitle: 반도체 회로를 만드는 바탕이 되는 얇은 원판입니다. 재료, 제조 과정, 종류, 시장을 정리했습니다.
lang: ko
updated: 2026-12-31
showToc: true
draft: true
---

웨이퍼(wafer)는 반도체 칩을 만드는 바탕이 되는 얇은 원판입니다. 대부분 실리콘으로 만듭니다. 칩을 하나씩 따로 만들지 않고 웨이퍼 한 장에 같은 회로를 여러 개 만든 다음 마지막에 잘라서 나눕니다.<sup>1</sup>

웨이퍼 제조는 보통 칩 회사가 직접 하지 않습니다. 신에쓰화학이나 SUMCO 같은 웨이퍼 전문 회사가 만들어 삼성전자, SK하이닉스, TSMC 같은 칩 회사에 납품합니다.

- 앞 단계에서 받는 것: 정제한 다결정 실리콘(폴리실리콘)
- 다음 단계로 넘기는 것: 표면을 거울처럼 연마하고 세정한 웨이퍼. 이후 [증착](/notes/semiconductor/process/deposition)이나 산화 공정에 들어갑니다.

## 단결정이 필요한 이유

실리콘은 원자가 규칙적으로 늘어선 결정 구조를 가집니다. 덩어리 전체에서 원자의 배열 방향이 하나로 이어지면 단결정, 방향이 다른 작은 결정이 여러 개 모여 있으면 다결정이라고 합니다.

다결정에서는 결정과 결정이 만나는 경계(결정립계)에서 원자 배열이 어긋납니다. 이 경계는 전자와 정공의 이동을 막고, 둘이 다시 결합해 사라지는 자리가 됩니다.<sup>2</sup> 칩 하나에 들어가는 수많은 트랜지스터는 특성이 서로 비슷해야 하는데, 일부가 결정립계 위에 놓이면 그 트랜지스터만 다르게 동작합니다. 그래서 칩에는 단결정 웨이퍼를 씁니다.

결정의 방향도 정해서 만듭니다. 논리 칩과 CMOS에는 표면이 {100} 면인 웨이퍼를 주로 쓰고, 일부 전력 소자나 MEMS에는 {111} 면을 씁니다.<sup>3</sup> 방향에 따라 공정 결과가 달라지기 때문입니다. 예를 들어 산화막이 자라는 속도는 결정 방향에 따라 다릅니다.<sup>4</sup>

## 제조 과정

```drawing
wafer
```

### 1. 폴리실리콘 준비

원료는 금속 불순물을 10억분의 몇(ppb) 이하로 줄인 고순도 폴리실리콘입니다.<sup>5</sup>

### 2. 잉곳 성장

폴리실리콘을 석영 도가니에 넣고 약 1,420℃에서 녹입니다.<sup>5</sup> 여기에 작은 단결정 조각인 씨결정(seed)을 대고 회전시키면서 천천히 끌어올립니다. 실리콘 융액이 씨결정에 닿아 굳을 때 씨결정과 같은 방향으로 원자가 배열되므로 전체가 단결정인 기둥이 만들어집니다. 이 기둥을 잉곳(ingot), 이 방법을 초크랄스키(Czochralski, CZ) 방식이라고 합니다.<sup>6</sup>

끌어올리는 속도는 시간당 몇 cm입니다.<sup>6</sup> 시간당 5cm라고 가정하면 1m를 키우는 데 20시간이 걸립니다. 인상 속도는 잉곳의 지름도 결정하므로 마음대로 높일 수 없습니다.

이 과정에서 두 가지가 결정에 섞입니다.

- **도펀트**: 웨이퍼의 전기적 성질을 정하려고 일부러 넣는 원소입니다. 붕소를 넣으면 p형, 인이나 비소, 안티모니를 넣으면 n형이 됩니다. 농도는 1cm³당 10¹³~10¹⁶개 수준입니다.<sup>3</sup>
- **산소**: 석영 도가니에서 녹아 나와 섞입니다. 농도는 1cm³당 10¹⁸개 정도입니다.<sup>6</sup>

산소를 줄여야 할 때는 도가니를 쓰지 않는 플로트존(Float Zone, FZ) 방식을 씁니다. 다결정 막대의 일부만 차례로 녹였다가 굳히는 방법으로, CZ보다 순도가 높습니다.<sup>6</sup>

### 3. 절단

잉곳의 둘레를 갈아 지름을 맞추고 약 1mm 두께로 자릅니다.<sup>5</sup>

### 4. 래핑과 식각

자른 면은 거칠고 손상되어 있습니다. 알루미나 연마재로 양면을 갈아 두께를 맞추고 평행하게 만드는 작업이 래핑입니다. 그다음 화학 약품으로 표면을 녹여 래핑할 때 생긴 손상층을 없앱니다.<sup>5</sup>

### 5. 연마, 세정, 검사

입자가 매우 고운 콜로이달 실리카로 표면을 거울처럼 연마합니다. 마지막으로 세정하고 검사합니다.<sup>5</sup>

## 크기와 두께

지름이 클수록 한 장에서 나오는 칩이 많아 칩 하나를 만드는 비용이 줄어듭니다. 그래서 웨이퍼는 150mm, 200mm, 300mm로 커져 왔습니다.<sup>1</sup>

아래 표의 칩 수는 가로세로 10mm인 칩을 만든다고 가정하고, 가장자리에서 잘리는 칩을 빼는 근사식으로 직접 계산한 값입니다. 칩 사이의 절단선과 불량은 넣지 않았습니다.

<div class="table"><table><thead><tr><th>지름</th><th>표준 두께</th><th>넓이</th><th>10mm × 10mm 칩 수(계산값)</th></tr></thead><tbody><tr><td>200mm</td><td>725μm</td><td>314cm²</td><td>약 270개</td></tr><tr><td>300mm</td><td>775μm</td><td>707cm²</td><td>약 640개</td></tr></tbody></table></div>

넓이는 2.25배인데 칩 수는 약 2.4배입니다. 웨이퍼가 크면 가장자리에서 버리는 비율이 줄어들기 때문입니다. 두께는 각 지름의 표준값입니다.<sup>3</sup>

200mm와 300mm 웨이퍼의 가장자리에는 노치(notch)라는 작은 홈이 있습니다. 장비가 이 홈을 보고 웨이퍼의 결정 방향을 맞춥니다.<sup>6</sup> 더 작은 웨이퍼는 홈 대신 한쪽을 평평하게 자른 플랫(flat)을 씁니다.<sup>3</sup>

## 종류

<div class="table"><table><thead><tr><th>종류</th><th>만드는 방법</th><th>특징</th></tr></thead><tbody><tr><td>폴리시드 웨이퍼</td><td>연마까지 마친 기본 웨이퍼</td><td>다른 웨이퍼의 바탕이 됨</td></tr><tr><td>에피택셜 웨이퍼</td><td>표면에 단결정 실리콘 층을 추가로 성장</td><td>바탕과 다른 농도의 층을 만들 수 있음</td></tr><tr><td>어닐드 웨이퍼</td><td>수소나 아르곤 분위기에서 고온 열처리</td><td>표면 근처의 산소를 줄임</td></tr><tr><td>SOI 웨이퍼</td><td>두 웨이퍼 사이에 절연 산화막을 넣음</td><td>소자가 있는 층이 아래 기판과 절연됨</td></tr></tbody></table></div>

분류는 SUMCO의 제품 목록을 따랐습니다.<sup>7</sup>

실리콘이 아닌 웨이퍼도 있습니다. 탄화규소(SiC)와 질화갈륨(GaN)은 전력 반도체에 씁니다.

## 시장

```chart
{"title": "세계 실리콘 웨이퍼 출하 면적", "unit": "백만 제곱인치", "source": "SEMI 연간 집계, 2025년 2월과 2026년 2월", "rows": [["2020", 12407], ["2021", 14165], ["2022", 14713], ["2023", 12602], ["2024", 12266], ["2025", 12973]]}
```

출하 면적은 2022년에 가장 컸고 2년 동안 줄었다가 2025년에 5.8% 늘었습니다. 같은 해 매출은 1.2% 줄어 114억 달러였습니다.<sup>8, 9</sup> 면적은 늘고 매출은 줄었으므로 면적당 평균 가격은 약 6.6% 내려간 것으로 계산됩니다. 300mm 웨이퍼 한 장의 넓이로 환산하면 평균 96달러 정도입니다. 여러 크기와 종류를 섞은 평균이므로 300mm 웨이퍼의 실제 거래 가격과는 다릅니다.

SEMI에 따르면 AI에 쓰는 첨단 논리 칩과 고대역폭 메모리(HBM)용 웨이퍼 수요는 강했습니다. 반면 자동차, 산업, 소비자용 전자 기기에 들어가는 성숙 공정 칩은 수요와 가격의 회복이 늦었습니다.<sup>8</sup>

주요 회사는 다음과 같습니다.

- **신에쓰화학(일본)**: 실리콘 웨이퍼 세계 1위라고 밝히고 있습니다.<sup>10</sup>
- **SUMCO(일본)**: 스스로 세계 2위라고 밝힙니다. 2025년 매출은 4,096억 엔, 직원은 9,714명입니다.<sup>11</sup>
- **글로벌웨이퍼스(대만), 실트로닉(독일), SK실트론(한국)**: 모두 실리콘 웨이퍼를 만드는 회사입니다.

회사별 점유율은 조사 기관마다 차이가 크고 원문을 확인하지 못해 적지 않았습니다.

## 최근 기술

### 후면 전력 공급

지금까지는 신호 배선과 전력 배선을 모두 웨이퍼 앞면에 만들었습니다. 후면 전력 공급은 전력 배선을 뒷면으로 옮기는 기술입니다. 인텔의 PowerVia는 앞면에 트랜지스터와 신호 배선을 만든 뒤 그 위에 지지용 웨이퍼를 붙이고 뒤집어, 원래 웨이퍼의 실리콘을 대부분 갈아 냅니다. 그 뒤에 뒷면 배선을 만듭니다.<sup>12</sup> 이 방식에서는 칩용 웨이퍼 외에 지지용 웨이퍼가 한 장 더 필요합니다.

### 300mm GaN과 SiC

전력 반도체용 웨이퍼도 300mm로 커지고 있습니다. 두 발표 모두 발표 시점에는 양산 전이었습니다.

- 인피니언은 2024년 9월 기존 300mm 시험 생산 라인에서 300mm GaN 웨이퍼를 만들었다고 발표했습니다. 200mm보다 칩이 약 2.3배 많이 나온다고 설명합니다.<sup>13</sup>
- 울프스피드는 2026년 1월 단결정 300mm SiC 웨이퍼를 만들었다고 발표했습니다.<sup>14</sup>

## 출처

1. [What is a Wafer?](https://semiconductor.samsung.com/support/tools-resources/fabrication-process/eight-essential-semiconductor-fabrication-processes-part-1-what-is-a-wafer/), Samsung Semiconductor, 2026년 12월 31일 확인
2. [Multi Crystalline Silicon](https://www.pveducation.org/pvcdrom/manufacturing-si-cells/multi-crystalline-silicon), PVEducation, 2026년 12월 31일 확인 (태양전지를 설명한 자료)
3. [Wafer (electronics)](https://en.wikipedia.org/wiki/Wafer_%28electronics%29), Wikipedia, 2026년 12월 31일 확인
4. [Semiconductor Front-End Process Episode 2](https://news.skhynix.com/en/semiconductor-front-end-process-episode-2/), SK hynix Newsroom, 2026년 12월 31일 확인
5. [Production Processes](https://www.sumcosi.com/english/products/process/step_01.html), SUMCO, 2026년 12월 31일 확인
6. [Single Crystal Silicon Wafer Manufacturing](https://www.mks.com/n/crystal-silicon-wafer-manufacturing), MKS, 2026년 12월 31일 확인
7. [Product Lineup](https://www.sumcosi.com/english/products/lineup.html), SUMCO, 2026년 12월 31일 확인
8. [SEMI Reports 2025 Annual Worldwide Silicon Wafer Shipments and Revenue Results](https://www.prnewswire.com/in/news-releases/semi-reports-2025-annual-worldwide-silicon-wafer-shipments-and-revenue-results-302683061.html), SEMI, 2026년 2월 10일
9. [Worldwide Silicon Wafer Shipments and Revenue Start Recovery in Late 2024](https://www.prnewswire.com/in/news-releases/worldwide-silicon-wafer-shipments-and-revenue-start-recovery-in-late-2024-semi-reports-302375213.html), SEMI, 2025년 2월 (그래프의 2020~2024년 수치)
10. [Company](https://www.shinetsu.co.jp/en/company/), Shin-Etsu Chemical, 2026년 12월 31일 확인
11. [SUMCO Corporation](https://www.sumcosi.com/english/), SUMCO, 2026년 12월 31일 확인 (2025년 12월 말 기준)
12. [Intel Is All-In on Backside Power Delivery](https://spectrum.ieee.org/backside-power-delivery-2661088734), IEEE Spectrum, 2026년 12월 31일 확인
13. [Infineon pioneers world's first 300 mm power gallium nitride technology](https://www.infineon.com/cms/en/about-infineon/press/press-releases/2024/INFXX202409-142.html), Infineon, 2024년 9월 11일
14. [Wolfspeed Achieves 300 mm Silicon Carbide Technology Breakthrough](https://www.wolfspeed.com/company/news-events/news/wolfspeed-achieves-300mm-silicon-carbide-sic-technology-breakthrough/), Wolfspeed, 2026년 1월 13일
