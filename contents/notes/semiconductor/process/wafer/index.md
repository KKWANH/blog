---
title: 웨이퍼
subtitle: 모래에서 뽑은 실리콘이 칩의 바탕이 되는 둥근 원판이 되기까지를 다룹니다.
lang: ko
showToc: true
draft: true
---

## 무슨 일을 하나

[직접 쓰기: 웨이퍼가 왜 필요한지, 왜 하필 결정 하나로 된 실리콘이어야 하는지 관호의 말로 세 문장]

- 받는 것: 금속 불순물을 수 ppb 이하로 줄인 폴리실리콘<sup>1</sup>
- 넘기는 것: 거울처럼 닦고 씻어 검사까지 마친 원판. 다음은 [증착](/notes/semiconductor/process/deposition)입니다.

## 어떻게 만드나

```drawing
wafer
```

1. **결정 키우기.** 폴리실리콘을 석영 도가니에 넣고 약 1,420℃에서 녹입니다. 씨결정을 표면에 대고 돌리면서 끌어올리면 원자 배열이 같은 기둥(잉곳)이 자랍니다. 초크랄스키(CZ) 방식이라고 부릅니다.<sup>1</sup> 끌어올리는 속도는 한 시간에 몇 cm이고, 이 속도가 지름을 정합니다.<sup>2</sup>
2. **자르기.** 기둥 둘레를 갈아 지름을 맞춘 뒤 약 1mm 두께로 썹니다.<sup>1</sup>
3. **갈기.** 알루미나 연마재로 두께를 맞추고 양면을 평행하게 만듭니다.<sup>1</sup>
4. **깎아 내기.** 앞 단계에서 생긴 표면 손상을 화학 약품으로 없앱니다.<sup>1</sup>
5. **거울면 만들기.** 콜로이달 실리카로 화학적·기계적 연마를 합니다.<sup>1</sup>
6. **세정과 검사.**<sup>1</sup>

지름 200mm와 300mm 웨이퍼는 가장자리에 작은 홈(노치)을 하나 내어 결정 방향을 표시합니다.<sup>2</sup>

[직접 쓰기: 이 가운데 가장 어렵다고 생각하는 단계와 이유]

## 어떤 종류가 있나

<div class="table"><table><thead><tr><th>종류</th><th>무엇이 다른가</th></tr></thead><tbody><tr><td>폴리시드</td><td>잘라서 거울면으로 닦은 기본 웨이퍼</td></tr><tr><td>에피택셜</td><td>폴리시드 웨이퍼 위에 단결정 실리콘 층을 한 겹 더 기른 것</td></tr><tr><td>어닐드</td><td>수소나 아르곤 속에서 고온으로 구워 표면 근처의 산소를 뺀 것</td></tr><tr><td>SOI</td><td>두 웨이퍼 사이에 절연 산화막을 끼운 것</td></tr></tbody></table></div>

표의 구분은 SUMCO의 제품 분류를 따랐습니다.<sup>3</sup>

## 어떤 회사가 있나

일본의 신에쓰화학은 반도체 실리콘에서 세계 1위라고 스스로 밝힙니다.<sup>6</sup> 같은 일본의 SUMCO도 웨이퍼를 전문으로 만듭니다.<sup>3</sup>

[확인 필요: 글로벌웨이퍼스, 실트로닉, SK실트론을 포함한 회사별 점유율. 시장 조사 회사마다 숫자가 달라 연차 보고서로 확인한 뒤 적기]

## 숫자로 보기

```chart
{"title": "세계 실리콘 웨이퍼 출하 면적", "unit": "백만 제곱인치", "source": "SEMI 연간 집계, 2025년 2월과 2026년 2월", "rows": [["2020", 12407], ["2021", 14165], ["2022", 14713], ["2023", 12602], ["2024", 12266], ["2025", 12973]]}
```

2025년 출하 면적은 5.8% 늘었지만 매출은 1.2% 줄어 114억 달러였습니다.<sup>4</sup> SEMI는 AI용 로직에 쓰는 에피택셜 웨이퍼와 HBM용 폴리시드 웨이퍼가 출하를 늘렸고, 그 밖의 전통적인 용도는 회복이 더뎠다고 설명합니다.<sup>4</sup>

[직접 쓰기: 많이 팔렸는데 매출은 왜 줄었는지에 대한 해석. 해석이라고 밝히기]

## 새로 나온 기술

**뒷면으로 전기를 넣는 칩.** 트랜지스터와 배선을 만든 뒤 빈 웨이퍼를 그 위에 붙여 받치고, 통째로 뒤집어 원래 웨이퍼를 거의 다 갈아 냅니다. 드러난 뒷면에 전력 배선을 만듭니다. 인텔이 PowerVia라는 이름으로 설명한 방법입니다.<sup>7</sup> 이 방식에서는 칩 하나에 웨이퍼가 두 장 듭니다.

**실리콘이 아닌 300mm 웨이퍼.** 두 가지 모두 아직 대량 생산 전입니다.

- 질화갈륨(GaN): 인피니언이 2024년 9월에 300mm 웨이퍼를 시험 생산 라인에서 만들었다고 발표했습니다.<sup>8</sup>
- 탄화규소(SiC): 울프스피드가 2026년 1월에 결정 하나로 된 300mm 웨이퍼를 만들었다고 발표했습니다. 상용화는 앞으로의 일이라고 했습니다.<sup>9</sup>

[확인 필요: 공개하기 직전에 두 회사의 최신 발표를 다시 보기]

## 출처

1. [Production Processes](https://www.sumcosi.com/english/products/process/step_01.html), SUMCO, 2026년 12월 31일 확인
2. [Single Crystal Silicon Wafer Manufacturing](https://www.mks.com/n/crystal-silicon-wafer-manufacturing), MKS, 2026년 12월 31일 확인
3. [Product Lineup](https://www.sumcosi.com/english/products/lineup.html), SUMCO, 2026년 12월 31일 확인
4. [SEMI Reports 2025 Annual Worldwide Silicon Wafer Shipments and Revenue Results](https://www.prnewswire.com/in/news-releases/semi-reports-2025-annual-worldwide-silicon-wafer-shipments-and-revenue-results-302683061.html), SEMI, 2026년 2월 10일
5. [Worldwide Silicon Wafer Shipments and Revenue Start Recovery in Late 2024](https://www.prnewswire.com/in/news-releases/worldwide-silicon-wafer-shipments-and-revenue-start-recovery-in-late-2024-semi-reports-302375213.html), SEMI, 2025년 2월 (2020~2024년 수치)
6. [Company](https://www.shinetsu.co.jp/en/company/), Shin-Etsu Chemical, 2026년 12월 31일 확인
7. [Backside power delivery](https://spectrum.ieee.org/backside-power-delivery-2661088734), IEEE Spectrum, 2026년 12월 31일 확인
8. [Infineon pioneers world's first 300 mm power gallium nitride technology](https://www.infineon.com/cms/en/about-infineon/press/press-releases/2024/INFXX202409-142.html), Infineon, 2024년 9월 11일
9. [Wolfspeed Achieves 300 mm Silicon Carbide Technology Breakthrough](https://www.wolfspeed.com/company/news-events/news/wolfspeed-achieves-300mm-silicon-carbide-sic-technology-breakthrough/), Wolfspeed, 2026년 1월 13일
