---
title: 웨이퍼
subtitle: 칩은 하나씩 만들지 않습니다. 둥근 실리콘 판 하나에 여럿을 한꺼번에 찍고 마지막에 잘라 냅니다.
lang: ko
showToc: true
draft: true
---

## 도우부터 펴기

삼성전자는 칩 만드는 일을 피자에 비유합니다.<sup>1</sup> 웨이퍼는 토핑을 올리기 전의 도우입니다. 도우가 크면 한 판에서 나오는 조각도 많으니 웨이퍼도 지름 150mm에서 200mm, 300mm로 커졌습니다.<sup>1</sup> 200mm에서 300mm로 가면 넓이는 2.25배가 됩니다.

다만 이 도우에는 까다로운 조건이 하나 붙습니다. 판 전체가 결정 하나, 그러니까 단결정이어야 합니다.

녹은 실리콘을 그냥 식히면 작은 결정 여럿이 다닥다닥 붙은 채로 굳습니다. 결정끼리 만나는 경계에서는 원자의 줄이 어긋나 있어서 지나가던 전자가 막히거나 붙잡힙니다.<sup>2</sup> 칩 하나에는 똑같이 움직여야 할 트랜지스터가 빼곡한데, 그중 몇 개만 경계 위에 놓인다면 곤란하겠지요. 그래서 처음부터 경계가 없는 판을 만듭니다.

- 받는 것: 작은 결정이 뭉친 실리콘 덩어리(폴리실리콘). 금속 불순물은 10억분의 몇(ppb) 이하로 줄인 상태입니다.<sup>3</sup>
- 넘기는 것: 거울처럼 닦고 씻어 검사까지 마친 원판. 다음은 [증착](/notes/semiconductor/process/deposition)입니다.

## 한 시간에 몇 cm

```drawing
wafer
```

폴리실리콘을 석영 도가니에 담아 약 1,420℃에서 녹입니다.<sup>3</sup> 여기에 작은 씨결정을 살짝 담갔다가 돌리면서 천천히 끌어올립니다. 녹은 실리콘이 씨결정에 달라붙어 굳을 때 원자들은 씨결정의 줄을 그대로 따라 섭니다.<sup>4</sup> 이렇게 자란 기둥을 잉곳, 이 방법을 초크랄스키(CZ) 방식이라고 부릅니다.

끌어올리는 속도는 한 시간에 몇 cm입니다.<sup>4</sup> 시간당 5cm로 잡으면 1m를 키우는 데 스무 시간이 걸립니다. 그렇다고 서두를 수도 없습니다. 끌어올리는 속도가 기둥의 지름까지 정하기 때문입니다.<sup>4</sup>

도가니도 흔적을 남깁니다. 석영은 실리콘과 산소로 된 물질이라 기둥에 산소가 조금 섞여 들어갑니다.<sup>4</sup>

## 썰고 나서 흠 지우기

기둥은 둘레를 갈아 지름을 맞춘 다음 약 1mm 두께로 썹니다.<sup>3</sup> 톱이 지나간 면은 거칠고 상해 있습니다. 남은 공정은 거의 다 이 흠을 지우는 일입니다.

1. 알루미나 연마재로 갈아 두께를 맞추고 양면을 평행하게 만듭니다.
2. 갈면서 생긴 손상을 화학 약품으로 녹여 없앱니다.
3. 아주 고운 콜로이달 실리카로 거울이 될 때까지 닦습니다.
4. 씻고 검사합니다.

앞 단계가 남긴 흠을 다음 단계가 더 고운 방법으로 없애는 순서입니다.<sup>3</sup> 표면의 흠은 이렇게 지울 수 있지만, 결정이 어긋나게 자랐다면 아무리 닦아도 소용이 없습니다.

완성된 200mm와 300mm 웨이퍼를 보면 가장자리에 작은 홈이 하나 있습니다. 결정이 어느 쪽을 보고 있는지 알려 주는 표시로, 노치라고 부릅니다.<sup>4</sup>

## 네 가지 웨이퍼

<div class="table"><table><thead><tr><th>종류</th><th>무엇이 다른가</th></tr></thead><tbody><tr><td>폴리시드</td><td>거울면으로 닦은 기본 웨이퍼</td></tr><tr><td>에피택셜</td><td>그 위에 단결정 실리콘 층을 한 겹 더 기른 것</td></tr><tr><td>어닐드</td><td>수소나 아르곤 속에서 고온으로 구워 표면 근처의 산소를 뺀 것</td></tr><tr><td>SOI</td><td>두 웨이퍼 사이에 절연 산화막을 끼운 것</td></tr></tbody></table></div>

SUMCO의 제품 분류를 따랐습니다.<sup>5</sup> 어닐드 웨이퍼에서 빼내는 산소가 바로 도가니에서 온 산소입니다.

## 더 팔고 덜 번 2025년

```chart
{"title": "세계 실리콘 웨이퍼 출하 면적", "unit": "백만 제곱인치", "source": "SEMI 연간 집계, 2025년 2월과 2026년 2월", "rows": [["2020", 12407], ["2021", 14165], ["2022", 14713], ["2023", 12602], ["2024", 12266], ["2025", 12973]]}
```

2025년 출하 면적은 5.8% 늘었는데 매출은 1.2% 줄어 114억 달러였습니다.<sup>6</sup> 두 숫자로 계산하면 같은 넓이의 값이 6.6%쯤 내려갔습니다. 300mm 한 장 넓이로 바꾸면 평균 96달러 정도입니다. 크기와 종류가 다른 웨이퍼를 모두 섞은 평균이라, 300mm 웨이퍼의 실제 가격은 아닙니다.

업계 단체인 SEMI는 AI 덕분에 최신 연산용 칩과 고대역폭 메모리(HBM)에 쓰는 웨이퍼가 잘 팔렸다고 설명합니다. 매출이 준 까닭은 주로 다른 쪽에서 찾습니다. 자동차, 산업, 가전처럼 오래된 공정을 쓰는 칩은 수요도 가격도 아직 회복하지 못했습니다.<sup>6</sup>

웨이퍼를 만드는 큰 회사는 많지 않습니다. 일본의 신에쓰화학은 스스로 세계 1위라고 밝히고,<sup>8</sup> 같은 일본의 SUMCO는 2위라고 적어 두었습니다.<sup>9</sup> 독일 실트로닉, 대만 글로벌웨이퍼스, 한국 SK실트론도 있습니다. 회사별 점유율은 조사 기관마다 달라서 싣지 않았습니다.

## 칩 하나에 웨이퍼 두 장

지금까지 회로는 웨이퍼 앞면에만 있었습니다. 인텔의 PowerVia는 전기를 넣는 배선을 뒷면으로 옮깁니다. 앞면에 트랜지스터와 신호 배선을 만든 다음, 빈 웨이퍼를 그 위에 붙여 받치고 통째로 뒤집습니다. 그리고 원래 웨이퍼를 실리콘이 거의 남지 않을 때까지 갈아 냅니다.<sup>10</sup> 공들여 키운 결정 한 장은 대부분 갈려 나가고, 받침으로 한 장이 더 듭니다.

실리콘이 아닌 300mm 웨이퍼도 나오고 있습니다. 인피니언은 2024년 9월에 질화갈륨(GaN) 웨이퍼를 시험 생산 라인에서 만들었다고 발표했습니다.<sup>11</sup> 울프스피드는 2026년 1월에 탄화규소(SiC)로 단결정 300mm 웨이퍼를 만들었다고 했습니다.<sup>12</sup> 둘 다 발표할 때는 대량 생산 전이었습니다.

## 출처

1. [What is a Wafer?](https://semiconductor.samsung.com/support/tools-resources/fabrication-process/eight-essential-semiconductor-fabrication-processes-part-1-what-is-a-wafer/), Samsung Semiconductor, 2026년 12월 31일 확인
2. [Multi Crystalline Silicon](https://www.pveducation.org/pvcdrom/manufacturing-si-cells/multi-crystalline-silicon), PVEducation, 2026년 12월 31일 확인 (태양전지를 설명한 자료)
3. [Production Processes](https://www.sumcosi.com/english/products/process/step_01.html), SUMCO, 2026년 12월 31일 확인
4. [Single Crystal Silicon Wafer Manufacturing](https://www.mks.com/n/crystal-silicon-wafer-manufacturing), MKS, 2026년 12월 31일 확인
5. [Product Lineup](https://www.sumcosi.com/english/products/lineup.html), SUMCO, 2026년 12월 31일 확인
6. [SEMI Reports 2025 Annual Worldwide Silicon Wafer Shipments and Revenue Results](https://www.prnewswire.com/in/news-releases/semi-reports-2025-annual-worldwide-silicon-wafer-shipments-and-revenue-results-302683061.html), SEMI, 2026년 2월 10일
7. [Worldwide Silicon Wafer Shipments and Revenue Start Recovery in Late 2024](https://www.prnewswire.com/in/news-releases/worldwide-silicon-wafer-shipments-and-revenue-start-recovery-in-late-2024-semi-reports-302375213.html), SEMI, 2025년 2월 (그래프의 2020~2024년 수치)
8. [Company](https://www.shinetsu.co.jp/en/company/), Shin-Etsu Chemical, 2026년 12월 31일 확인
9. [SUMCO Corporation](https://www.sumcosi.com/english/), SUMCO, 2026년 12월 31일 확인 (2025년 12월 말 기준)
10. [Intel Is All-In on Backside Power Delivery](https://spectrum.ieee.org/backside-power-delivery-2661088734), IEEE Spectrum, 2026년 12월 31일 확인
11. [Infineon pioneers world's first 300 mm power gallium nitride technology](https://www.infineon.com/cms/en/about-infineon/press/press-releases/2024/INFXX202409-142.html), Infineon, 2024년 9월 11일
12. [Wolfspeed Achieves 300 mm Silicon Carbide Technology Breakthrough](https://www.wolfspeed.com/company/news-events/news/wolfspeed-achieves-300mm-silicon-carbide-sic-technology-breakthrough/), Wolfspeed, 2026년 1월 13일
