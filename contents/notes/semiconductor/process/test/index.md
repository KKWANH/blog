---
title: 테스트
subtitle: 완성된 칩이 설계대로 동작하는지 전기적으로 확인하고 불량을 골라내는 공정입니다. 웨이퍼 테스트, 패키지 테스트, 신뢰성 시험으로 나누어 정리했습니다.
lang: ko
updated: 2026-12-31
showToc: true
draft: true
---

테스트(test)는 칩에 전기 신호를 넣고 나온 결과를 기대한 값과 비교해 양품과 불량품을 나누는 공정입니다. 가장 큰 목적은 불량 제품이 고객에게 나가지 않게 하는 것입니다. 모든 항목을 오래 검사하면 불량은 줄지만 시간과 장비, 비용이 늘어나므로 필요한 항목을 정해 효율적으로 검사해야 합니다.<sup>1</sup>

제조 중에 하는 검사(inspection), 계측(metrology)과는 다릅니다. 검사와 계측은 무늬의 결함이나 치수를 보고, 테스트는 완성된 회로가 동작하는지를 봅니다.

- 앞 단계에서 받는 것: 회로를 완성한 웨이퍼 또는 조립을 마친 패키지
- 다음 단계로 넘기는 것: 양품으로 확인된 칩(패키징으로) 또는 제품(출하)

## 테스트를 두 번 하는 이유

테스트는 [패키징](/notes/semiconductor/process/packaging) 앞과 뒤에 합니다.

<div class="table"><table><thead><tr><th></th><th>웨이퍼 테스트</th><th>패키지 테스트</th></tr></thead><tbody><tr><td>시점</td><td>칩을 자르기 전</td><td>조립을 마친 뒤</td></tr><tr><td>목적</td><td>불량 칩을 패키징하지 않음</td><td>조립 중에 생긴 불량을 찾고 최종 성능을 확인</td></tr><tr><td>칩과 연결하는 방법</td><td>프로브 카드의 탐침을 칩의 패드에 접촉</td><td>소켓에 패키지를 꽂음</td></tr><tr><td>함께 쓰는 장비</td><td>테스터, 프로버</td><td>테스터, 핸들러</td></tr></tbody></table></div>

웨이퍼 테스트를 통과한 칩도 패키징 과정에서 불량이 생길 수 있어 다시 확인합니다.<sup>1</sup>

## 테스트의 종류

SK하이닉스는 테스트를 온도, 속도, 동작에 따라 나눕니다.<sup>1</sup>

- **온도**: 제품 사양의 최고 온도보다 높은 온도에서 하는 고온 테스트, 최저 온도보다 낮은 온도에서 하는 저온 테스트, 25℃에서 하는 상온 테스트가 있습니다. 고온과 저온은 사양에 10% 이상의 여유를 둡니다.
- **속도**: 기본 동작을 확인하는 코어 테스트와 목표 속도에서 동작하는지 확인하는 스피드 테스트가 있습니다.
- **동작**: 전압과 전류를 재는 DC 테스트, 신호의 시간 특성을 재는 AC 테스트, 회로가 기능대로 동작하는지 보는 기능 테스트가 있습니다.

## 웨이퍼 테스트

SK하이닉스가 설명한 메모리 웨이퍼 테스트의 순서는 다음과 같습니다.<sup>1</sup>

1. **EPM(electrical parameter monitoring)**: 트랜지스터의 특성과 접촉 저항 같은 기본 값을 재서 공정에 문제가 없는지 확인합니다.
2. **웨이퍼 번인(burn-in)**: 온도와 전압을 가해 초기에 고장 날 칩을 찾습니다.
3. **테스트**: 칩마다 동작을 확인하고 불량 위치를 기록합니다.
4. **리페어(repair)**: 불량 셀을 여분의 셀로 바꿉니다.
5. **재테스트**: 리페어가 제대로 되었는지 확인합니다.

### 프로브 카드

프로브 카드(probe card)는 테스터와 웨이퍼를 연결하는 부품입니다. 아래쪽에 있는 탐침이 칩의 패드에 닿아 신호를 전달합니다. 칩의 패드 배치에 맞춰 만들기 때문에 제품마다 다른 카드가 필요합니다.

### 리페어와 수율

메모리 칩은 셀의 수가 매우 많아 일부에 불량이 생길 수 있습니다. 그래서 설계할 때 여분의 셀을 미리 넣어 둡니다. 테스트에서 불량 셀을 찾으면 그 주소를 여분의 셀로 연결합니다. 예를 들어 256비트 D램에서 1비트가 불량이어도 여분의 셀로 바꾸면 다시 256비트 제품이 됩니다. 리페어를 하면 버리는 칩이 줄어 수율이 올라갑니다.<sup>1</sup>

수율(yield)은 전체 칩 가운데 양품의 비율입니다. 웨이퍼 한 장에서 칩 600개를 만들어 540개가 양품이면 수율은 90%입니다.

## 번인과 욕조 곡선

```drawing
test
```

반도체의 고장률은 시간에 따라 세 구간으로 나뉩니다. 사용 초기에는 제조 결함 때문에 고장이 많고, 그 뒤에는 낮은 수준을 유지하다가, 수명이 다하면 다시 늘어납니다.<sup>1</sup> 그래프 모양 때문에 욕조 곡선(bathtub curve)이라고 부릅니다.

번인은 높은 온도와 전압을 가해 초기 고장이 날 제품을 출하 전에 찾는 시험입니다. 웨이퍼 상태에서도 하고 패키지 상태에서도 합니다. 패키지 상태에서 번인과 테스트를 함께 하는 것을 TDBI(test during burn-in)라고 합니다.<sup>1</sup>

## 패키지 테스트

1. **TDBI**: 패키지 상태에서 번인을 합니다.
2. **전기적 테스트**: 데이터시트에 적힌 사양대로 동작하는지 여러 온도에서 확인합니다.
3. **외관 검사**: 레이저 마킹을 하고 균열, 마킹 오류, 눌리거나 빠진 솔더볼이 없는지 봅니다.<sup>1</sup>

테스트 장비 회사인 어드반테스트는 기능 테스트의 흐름을 다음과 같이 설명합니다. 핸들러가 패키지를 옮겨 테스트 위치에 놓고 온도를 맞추면, 테스터가 신호를 보내고 나온 값을 기준값과 비교합니다. 그 결과에 따라 핸들러가 제품을 분류합니다.<sup>2</sup>

## 신뢰성 시험

테스트가 지금 정상인지를 확인한다면, 신뢰성(reliability) 시험은 정해진 기간 동안 고장 없이 동작할지를 확인합니다. 모든 제품에 하지 않고 표본을 뽑아 가혹한 조건에서 시험합니다. 조건은 주로 JEDEC 표준을 따릅니다.<sup>3</sup>

<div class="table"><table><thead><tr><th>시험</th><th>내용</th></tr></thead><tbody><tr><td>EFR</td><td>초기 고장률. 사용 후 약 1년 안에 생기는 고장을 평가</td></tr><tr><td>HTOL</td><td>높은 온도와 전압에서 오래 동작시켜 수명을 평가</td></tr><tr><td>HTSL</td><td>높은 온도에서 보관</td></tr><tr><td>TC</td><td>온도를 반복해서 올리고 내림. 재료마다 열팽창이 달라 생기는 균열과 박리를 확인</td></tr><tr><td>HAST, THB</td><td>높은 온도와 습도에 노출</td></tr><tr><td>낙하 시험</td><td>1~1.2m 높이에서 떨어뜨림</td></tr></tbody></table></div>

## 칩을 쌓을 때의 수율

칩을 여러 개 쌓는 [HBM](/notes/semiconductor/process/packaging) 같은 제품에서는 불량 칩을 미리 골라내는 일이 더 중요합니다. 칩 하나가 불량이면 함께 쌓은 정상 칩도 쓸 수 없게 될 수 있습니다.

아래 표는 칩 하나가 정상일 확률에 따라 쌓은 칩이 모두 정상일 확률을 계산한 것입니다. 칩의 불량이 서로 독립이고, 쌓는 과정에서는 불량이 생기지 않으며, 쌓은 뒤에는 고칠 수 없다고 가정했습니다.

<div class="table"><table><thead><tr><th>칩 하나가 정상일 확률</th><th>8단</th><th>12단</th><th>16단</th></tr></thead><tbody><tr><td>99.9%</td><td>99.2%</td><td>98.8%</td><td>98.4%</td></tr><tr><td>99%</td><td>92.3%</td><td>88.6%</td><td>85.1%</td></tr><tr><td>95%</td><td>66.3%</td><td>54.0%</td><td>44.0%</td></tr></tbody></table></div>

칩 하나가 정상일 확률이 95%이면 16단으로 쌓았을 때 절반 이상이 불량이 됩니다. 그래서 쌓기 전에 충분히 테스트해 양품으로 확인한 칩(KGD, known good die)을 씁니다.

## 장비 회사

- **어드반테스트(일본)**: SoC와 메모리용 테스터를 만듭니다. 2026년 3월에 끝난 회계연도의 매출은 1조 1,286억 엔으로 전년보다 44.7% 늘었습니다. AI와 고성능 연산용 칩의 테스터 수요가 증가한 영향이라고 설명합니다.<sup>4</sup>
- **테라다인(미국)**: 반도체 테스터와 로봇을 만듭니다. 2025년 매출은 31.9억 달러로 전년보다 13% 늘었습니다.<sup>5</sup>
- **폼팩터(미국)**: 프로브 카드를 만듭니다.<sup>6</sup>

도쿄일렉트론은 웨이퍼 프로버를 만듭니다.<sup>7</sup> 다른 회사는 [후공정 회사](/notes/semiconductor/companies/back-end)에 정리했습니다.

## 출처

1. [Semiconductor Back-End Process Episode 1: Understanding Semiconductor Testing](https://news.skhynix.com/en/semiconductor-back-end-process-episode-1-understanding-semiconductor-testing/), SK hynix Newsroom, 2023년 4월 6일
2. [Our Business](https://www.advantest.com/en/about/business/), Advantest, 2026년 12월 31일 확인
3. [Semiconductor Back-End Process Episode 11: Reliability Tests and Standards](https://news.skhynix.com/en/semiconductor-back-end-process-episode-11-reliability-tests-and-standards-for-semiconductor-packages/), SK hynix Newsroom, 2023년 12월 20일
4. [Consolidated Financial Results for the Fiscal Year Ended March 31, 2026](https://www.advantest.com/document/en/investors/ir-library/result/E_FR_FY2025_FN.pdf), Advantest, 2026년 4월 27일
5. [Teradyne Reports Fourth Quarter and Full Year 2025 Results](https://investors.teradyne.com/news-events/press-releases/detail/433/teradyne-reports-fourth-quarter-and-full-year-2025-results), Teradyne, 2026년 2월 2일
6. [FormFactor](https://www.formfactor.com/), 2026년 12월 31일 확인
7. [Products](https://www.tel.com/product/), Tokyo Electron, 2026년 12월 31일 확인
