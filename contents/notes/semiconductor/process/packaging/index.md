---
title: 패키징
subtitle: 웨이퍼에서 잘라 낸 칩을 기판에 연결하고 보호하는 후공정입니다. 기본 조립 순서부터 HBM과 2.5D 패키지까지 정리했습니다.
lang: ko
updated: 2026-12-31
showToc: true
draft: true
---

패키징(packaging)은 웨이퍼에 만든 칩을 낱개로 자르고, 외부 회로와 연결하고, 충격과 습기로부터 보호하도록 감싸는 공정입니다. 웨이퍼 위에 회로를 만드는 전공정과 구분해 패키징과 [테스트](/notes/semiconductor/process/test)를 후공정(back-end)이라고 합니다.

- 앞 단계에서 받는 것: 회로를 완성하고 웨이퍼 테스트를 마친 웨이퍼
- 다음 단계로 넘기는 것: 기판에 붙일 수 있는 형태의 반도체 패키지. 이후 패키지 테스트를 합니다.

## 패키지의 역할

SK하이닉스는 패키지의 역할을 네 가지로 설명합니다.<sup>1</sup>

- **기계적 보호**: 얇고 깨지기 쉬운 칩을 충격과 외부 환경으로부터 보호합니다.
- **전기적 연결**: 칩과 시스템 기판 사이에 전원과 신호를 전달합니다.
- **기계적 연결**: 칩을 기판에 고정합니다.
- **방열**: 칩이 동작할 때 생기는 열을 밖으로 내보냅니다.

칩의 단자는 간격이 매우 좁아 일반 회로 기판에 바로 붙이기 어렵습니다. 패키지는 이 간격을 기판에 맞게 넓혀 주는 역할도 합니다.

## 기본 조립 순서

기판을 쓰는 일반적인 패키지의 순서입니다.<sup>2</sup>

### 1. 백그라인딩

웨이퍼의 뒷면을 갈아 얇게 만듭니다. 앞면의 회로는 테이프를 붙여 보호합니다. 거친 휠과 고운 휠로 차례로 갈고 마지막에 연마합니다.

칩을 하나만 넣는 패키지는 웨이퍼를 200~250μm 정도로 만듭니다.<sup>2</sup> 300mm 웨이퍼의 표준 두께인 775μm에서 시작하면 약 70%를 갈아 내는 것입니다. 칩을 여러 개 쌓는 패키지에서는 더 얇게 만들어야 합니다. 얇은 웨이퍼는 휘기 쉬워서 링 모양 틀에 고정한 상태로 다룹니다.

### 2. 다이싱

웨이퍼를 칩 단위로 자릅니다. 칩과 칩 사이에는 자르기 위해 비워 둔 스크라이브 레인(scribe lane)이 있습니다. 자르는 방법은 여러 가지입니다.

<div class="table"><table><thead><tr><th>방법</th><th>내용</th></tr></thead><tbody><tr><td>블레이드 다이싱</td><td>다이아몬드 입자가 붙은 휠로 자름. 스크라이브 레인이 휠보다 넓어야 함</td></tr><tr><td>레이저 다이싱</td><td>레이저로 닿지 않고 자름</td></tr><tr><td>DBG</td><td>먼저 앞면에서 일부만 자르고, 뒷면을 갈아 얇게 만들면서 칩을 분리함</td></tr><tr><td>SDBG</td><td>레이저로 웨이퍼 내부에 변질층을 만든 뒤 뒷면을 갈아 분리함. 자르는 폭이 좁고 얇은 칩의 강도가 좋음</td></tr></tbody></table></div>

DBG(dicing before grinding)와 SDBG는 DISCO의 설명을 참고했습니다.<sup>3</sup>

### 3. 다이 어태치

테이프에서 칩을 떼어 기판에 붙입니다. 액체 접착제를 쓰거나 필름 형태의 접착제(DAF, die attach film)를 씁니다. 칩을 쌓을 때는 두께가 일정한 DAF를 주로 씁니다.<sup>2</sup>

### 4. 전기적 연결

```drawing
packaging
```

**와이어 본딩**은 칩의 패드와 기판의 단자를 가는 금속 선으로 연결합니다. 열과 압력, 초음파 진동을 이용합니다. 선의 재료로는 금을 써 왔고 구리로 바뀌는 추세입니다.<sup>2, 4</sup>

**플립칩(flip chip)**은 칩의 앞면에 범프(bump)라는 작은 돌기를 만들고, 칩을 뒤집어 기판에 직접 붙입니다. 칩 전체 면적에 단자를 배치할 수 있고 연결 거리가 짧습니다. 칩과 기판 사이의 빈틈은 언더필(underfill)이라는 수지로 채워 접합부를 보호합니다.<sup>2</sup>

### 5. 몰딩

에폭시 수지(EMC, epoxy molding compound)로 칩과 연결부를 감쌉니다. 녹인 수지를 틀 안으로 밀어 넣는 트랜스퍼 몰딩과, 틀에 수지 가루를 먼저 넣고 누르는 컴프레션 몰딩이 있습니다. 쌓는 칩이 많아지고 패키지가 얇아지면서 트랜스퍼 방식은 한계에 가까워졌다고 합니다.<sup>2</sup>

### 6. 마킹, 솔더볼 부착, 절단

레이저로 제품 이름과 번호를 새기고, 기판 아래쪽에 솔더볼을 붙인 뒤 열을 가해 고정합니다. 마지막으로 여러 개가 붙어 있는 기판을 패키지 하나씩 자릅니다(singulation).<sup>2</sup>

## 패키지의 종류

### 리드프레임과 기판

리드프레임 패키지는 금속판을 가공해 만든 다리로 외부와 연결합니다. 몰딩 다음에 다리를 자르고, 도금하고, 구부리는 과정이 있습니다. 기판 패키지는 배선이 있는 회로 기판을 쓰고 아래쪽 전체에 솔더볼을 배치합니다(BGA, ball grid array).<sup>2, 4</sup> 단자가 많이 필요하면 기판 패키지가 유리합니다.

### 웨이퍼 레벨 패키지

일반 패키징은 칩을 자른 다음에 하지만, 웨이퍼 레벨 패키지(WLP)는 자르기 전에 웨이퍼 상태에서 배선과 솔더볼을 만듭니다. 노광, 스퍼터링, 전해 도금, 감광막 제거, 금속 식각을 사용해 전공정과 비슷한 방법으로 만듭니다.<sup>5</sup>

- **팬인(fan-in)**: 칩 크기 안에만 솔더볼을 배치합니다. 패키지 크기가 칩과 같습니다.
- **팬아웃(fan-out)**: 자른 칩을 간격을 두고 다시 배열해 수지로 굳히고, 칩 바깥까지 배선을 넓혀 솔더볼을 배치합니다. 칩보다 단자를 많이 놓을 수 있습니다.<sup>6</sup>

칩 단자의 위치를 다른 곳으로 옮기는 금속 배선층을 재배선층(RDL, redistribution layer)이라고 합니다.

## 칩을 쌓는 기술

### TSV

TSV(through-silicon via)는 칩을 수직으로 관통하는 전극입니다. 칩의 가장자리에만 선을 연결하는 와이어 본딩과 달리 칩 안쪽에 많은 연결을 만들 수 있습니다. SK하이닉스의 설명에 따르면 데이터 단자 수가 와이어 본딩 적층에서는 32개까지인데 TSV를 쓴 HBM에서는 1,024개입니다.<sup>7</sup>

만드는 순서는 대략 다음과 같습니다.<sup>6</sup>

1. 트랜지스터를 만든 뒤 금속 배선을 만들기 전에 실리콘에 구멍을 뚫습니다.
2. 구멍 안에 절연막을 입히고 구리를 도금해 채운 다음 표면을 CMP로 평평하게 만듭니다.
3. 배선과 앞면 범프를 만듭니다.
4. 지지용 웨이퍼에 붙이고 뒷면을 갈아 TSV를 노출시킨 뒤 뒷면 범프를 만듭니다.
5. 지지용 웨이퍼를 떼고 칩을 잘라 쌓습니다.

### HBM

HBM(high bandwidth memory)은 D램 칩을 여러 장 쌓고 TSV로 연결한 메모리입니다. 데이터 통로의 폭을 넓혀 속도를 높입니다. 2025년 4월에 나온 HBM4 표준의 주요 사양은 다음과 같습니다.<sup>8</sup>

<div class="table"><table><thead><tr><th>항목</th><th>HBM4 표준(JESD270-4)</th></tr></thead><tbody><tr><td>인터페이스 폭</td><td>2,048비트</td></tr><tr><td>핀당 속도</td><td>최대 8Gb/s</td></tr><tr><td>스택당 대역폭</td><td>최대 2TB/s</td></tr><tr><td>독립 채널</td><td>32개(HBM3는 16개)</td></tr><tr><td>적층 수</td><td>4, 8, 12, 16단</td></tr><tr><td>최대 용량</td><td>64GB(32Gb 칩 16단)</td></tr></tbody></table></div>

대역폭은 2,048비트 × 8Gb/s ÷ 8 = 2,048GB/s로 확인할 수 있습니다.

실제 제품은 표준보다 빠릅니다. SK하이닉스는 2025년 9월 HBM4 개발을 마치면서 핀당 속도가 10Gb/s를 넘는다고 발표했습니다.<sup>9</sup> 2026년 12월 27일에는 다음 세대인 HBM4E의 초기 양산을 발표했고, 속도는 16Gb/s를 넘는다고 밝혔습니다.<sup>10</sup>

### 칩을 붙이는 방법

<div class="table"><table><thead><tr><th>방법</th><th>내용</th></tr></thead><tbody><tr><td>TC-NCF</td><td>칩 사이에 비전도성 필름(NCF)을 넣고 칩마다 열과 압력을 가해 붙임</td></tr><tr><td>MR-MUF</td><td>범프를 녹여 연결한 다음 칩 사이의 빈틈을 액체 수지로 한꺼번에 채우고 굳힘</td></tr><tr><td>하이브리드 본딩</td><td>범프 없이 구리와 구리, 절연막과 절연막을 직접 붙임</td></tr></tbody></table></div>

SK하이닉스의 기술 기고문은 접합 간격을 솔더 범프 약 100μm, 마이크로 범프 약 20μm, 하이브리드 본딩 1μm 미만으로 소개합니다. 하이브리드 본딩은 간격을 크게 줄일 수 있지만 비용이 플립칩의 2~3배이고, HBM에는 HBM4E나 HBM5에서 본격적으로 쓰일 것으로 전망합니다.<sup>11</sup> 외부 필자의 전망이므로 실제 적용 시기는 달라질 수 있습니다.

### 2.5D 패키지

2.5D 패키지는 여러 칩을 인터포저(interposer)라는 중간 기판 위에 나란히 놓고 연결하는 구조입니다. 대표적인 예가 TSMC의 CoWoS로, 프로세서와 HBM을 한 패키지에 넣을 때 씁니다.<sup>12</sup>

CoWoS에는 S, R, L 세 종류가 있습니다. TSMC는 2025년에 레티클 크기의 5.5배인 인터포저용 CoWoS의 인증을 마쳤고 2026년에 양산을 시작할 계획이라고 밝혔습니다.<sup>13</sup> 레티클 크기는 노광 장비가 한 번에 찍을 수 있는 최대 면적입니다.

칩을 위아래로 직접 쌓는 방식은 3D 패키지라고 합니다. TSMC의 SoIC가 여기에 해당합니다.<sup>13</sup>

## 어려운 점

- **휨(warpage)**: 실리콘, 수지, 기판은 열을 받을 때 늘어나는 정도(열팽창 계수)가 다릅니다. 온도가 바뀌면 패키지가 휘거나 접합부에 힘이 걸립니다.
- **방열**: 칩을 쌓으면 안쪽 칩의 열이 빠져나가기 어렵습니다.
- **수율**: 여러 칩을 한 패키지에 넣으면 하나만 불량이어도 전체를 못 쓰게 됩니다. 그래서 조립 전에 정상으로 확인된 칩(KGD, known good die)을 쓰는 것이 중요합니다. 자세한 계산은 [테스트](/notes/semiconductor/process/test) 글에 있습니다.

## 시장과 회사

패키징과 테스트를 전문으로 하는 회사를 OSAT(outsourced semiconductor assembly and test)라고 합니다.

```chart
{"title": "2024년 OSAT 매출 상위 3개 회사", "unit": "억 달러", "source": "TrendForce, 2025년 5월 13일", "rows": [["ASE(대만)", 185.4], ["앰코(미국)", 63.2], ["JCET(중국)", 50]]}
```

상위 10개 회사의 매출을 더하면 415.6억 달러이고, ASE가 그 가운데 약 45%를 차지했습니다.<sup>14</sup> 이 비율은 상위 10개 회사 안에서 계산한 값이며 전체 시장 점유율이 아닙니다.

TSMC, 삼성전자, 인텔, SK하이닉스 같은 칩 회사도 첨단 패키징을 직접 합니다. 회사별 내용은 [후공정 회사](/notes/semiconductor/companies/back-end)에 정리했습니다.

## 출처

1. [Semiconductor Back-End Process Episode 2](https://news.skhynix.com/en/semiconductor-back-end-process-episode-2-semiconductor-packaging/), SK hynix Newsroom, 2026년 12월 31일 확인
2. [Semiconductor Back-End Process Episode 6: Conventional Packages](https://news.skhynix.com/en/semiconductor-back-end-process-episode-6-conventional-packages/), SK hynix Newsroom, 2026년 12월 31일 확인
3. [DBG Process](https://www.disco.co.jp/eg/solution/library/dbg_process.html), [SDBG Process](https://www.disco.co.jp/eg/solution/library/dbg/sdbg.html), DISCO, 2026년 12월 31일 확인
4. [Semiconductor Back-End Process Episode 9: Materials in Conventional Packaging](https://news.skhynix.com/en/semiconductor-back-end-process-episode-9-roles-of-materials-in-conventional-packaging/), SK hynix Newsroom, 2026년 12월 31일 확인
5. [Semiconductor Back-End Process Episode 7: The Wafer-Level Packaging Process](https://news.skhynix.com/en/semiconductor-back-end-process-episode-7-the-wafer-level-packaging-process/), SK hynix Newsroom, 2026년 12월 31일 확인
6. [Semiconductor Back-End Process Episode 8: Wafer-Level Packages](https://news.skhynix.com/en/semiconductor-back-end-process-episode-8-the-process-stages-of-wafer-level-packages/), SK hynix Newsroom, 2026년 12월 31일 확인
7. [Semiconductor Back-End Process Episode 4: Packages, Part 2](https://news.skhynix.com/en/semiconductor-back-end-process-episode-4-packages-part-2/), SK hynix Newsroom, 2026년 12월 31일 확인
8. [JEDEC and Industry Leaders Collaborate to Release JESD270-4 HBM4 Standard](https://www.silicon.co.uk/press-release/jedec-and-industry-leaders-collaborate-to-release-jesd270-4-hbm4-standard-advancing-bandwidth-efficiency-and-capacity-for-ai-and-hpc), JEDEC 보도자료, 2025년 4월 16일
9. [SK hynix Completes World's First HBM4 Development](https://news.skhynix.com/en/sk-hynix-completes-worlds-first-hbm4-development-and-readies-mass-production/), SK hynix, 2025년 9월 12일
10. [Mass production of HBM4E](https://news.skhynix.com/en/mass-production-hbm4e/), SK hynix, 2026년 12월 27일
11. [Tech Note Series Ep. 2](https://news.skhynix.com/en/tech-note-series-ep2/), SK hynix Newsroom 외부 기고, 2026년 8월 25일
12. [Intel Vs. Samsung Vs. TSMC](https://semiengineering.com/intel-vs-samsung-vs-tsmc/), Semiconductor Engineering, 2026년 12월 31일 확인
13. [HPC Wafer Level System Integration](https://www.tsmc.com/english/dedicatedFoundry/technology/platform_HPC_tech_WLSI), TSMC, 2026년 12월 31일 확인
14. [Top 10 OSAT Companies of 2024 Revealed](https://www.trendforce.com/presscenter/news/20250513-12577.html), TrendForce, 2025년 5월 13일
