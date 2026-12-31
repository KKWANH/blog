---
title: 노광
subtitle: 빛으로 회로 무늬를 웨이퍼에 옮기는 단계입니다. 칩을 얼마나 작게 만들 수 있는지가 여기서 정해집니다.
lang: ko
showToc: true
draft: true
---

## 줄여서 찍는 사진

필름 사진을 뽑을 때는 필름에 빛을 비추고 렌즈로 키워 인화지에 맺히게 합니다. 노광도 거의 같습니다. 필름 자리에 회로 도면이 그려진 마스크가 있고, 인화지 자리에 감광막을 바른 웨이퍼가 있습니다. 다만 인화는 그림을 키우고 노광은 줄입니다.<sup>1</sup>

- 받는 것: 표면에 박막을 입히고 감광막을 바른 웨이퍼
- 넘기는 것: 회로 무늬대로 감광막이 남은 웨이퍼. 다음은 [식각](/notes/semiconductor/process/etch)입니다.

## 한 칸 찍고 옮기고, 또 한 칸

```drawing
litho
```

먼저 웨이퍼에 감광막을 바릅니다. 빛을 받으면 성질이 변하는 막입니다. 빛을 받은 곳이 녹기 쉬워지면 양성, 반대로 단단해지면 음성이라고 합니다. 더 작은 무늬를 그릴 수 있는 양성을 많이 씁니다.<sup>2</sup>

그다음 마스크에 빛을 통과시키고 렌즈로 무늬를 줄여 감광막에 맺히게 합니다. 한 번에 웨이퍼 전체를 찍지는 못합니다. 한 칸을 찍고 웨이퍼를 조금 옮겨 같은 무늬를 또 찍습니다.<sup>1</sup> 다 찍은 웨이퍼를 굽고 현상액으로 씻으면, 녹기 쉬운 곳이 사라지면서 무늬가 드러납니다.<sup>2</sup>

여기까지 해도 웨이퍼 자체에 새겨진 것은 없습니다. 감광막에 그림이 생겼을 뿐이고, 파내는 일은 식각이 맡습니다. 칩은 층층이 쌓아 만들기 때문에 이 과정을 층마다 되풀이합니다.

## 38nm에서 막힌 까닭

붓이 굵으면 가는 선을 못 그립니다. 빛에도 비슷한 한계가 있습니다. 그릴 수 있는 가장 작은 크기(CD)는 이렇게 셈합니다.<sup>3</sup>

> CD = k1 × λ ÷ NA

λ는 빛의 파장, NA는 렌즈가 빛을 얼마나 넓게 모으는지를 나타내는 값입니다. 파장이 짧고 렌즈가 넓을수록 작게 그립니다. k1에는 공정의 솜씨가 들어갑니다. 다듬을수록 내려가지만 0.25가 물리적인 한계입니다.<sup>3</sup>

장비 회사가 밝힌 해상도를 식에 넣고 k1을 거꾸로 계산해 봤습니다. 마지막 두 열이 계산한 값이고, 나머지는 ASML과 니콘이 공개한 값입니다.<sup>4, 6, 11</sup>

<div class="table"><table><thead><tr><th>방식</th><th>파장</th><th>NA</th><th>해상도</th><th>k1</th><th>k1이 0.25라면</th></tr></thead><tbody><tr><td>ArF 액침</td><td>193nm</td><td>1.35</td><td>38nm</td><td>0.27</td><td>36nm</td></tr><tr><td>EUV</td><td>13.5nm</td><td>0.33</td><td>13nm</td><td>0.32</td><td>10nm</td></tr><tr><td>High-NA EUV</td><td>13.5nm</td><td>0.55</td><td>8nm</td><td>0.33</td><td>6nm</td></tr></tbody></table></div>

ArF 액침은 38nm까지 그립니다. k1을 한계까지 밀어붙여도 36nm이니, 남은 여유는 2nm뿐입니다. 이보다 가는 무늬가 필요하면 한 층을 여러 번에 나눠 찍거나 빛을 바꿔야 합니다. EUV가 필요해진 까닭입니다.

## 1초에 5만 번 터지는 주석

```chart
{"title": "노광에 쓰는 빛의 파장", "unit": "nm", "source": "ASML, Light & lasers", "rows": [["g선(수은등)", 436], ["i선(수은등)", 365], ["KrF 레이저", 248], ["ArF 레이저", 193], ["EUV", 13.5]]}
```

수은등에서 레이저로 오는 동안 파장은 조금씩 짧아졌습니다. 그러다 193nm에서 13.5nm로 한 번에 뛰었고, 빛을 만드는 방법도 완전히 달라졌습니다. EUV 장비는 지름 25μm쯤 되는 녹은 주석 방울을 떨어뜨리고 레이저로 두 번 때립니다. 첫 번째에 납작해지고 두 번째에 증발하면서 빛을 내는 플라스마가 됩니다. 이 일을 1초에 5만 번 합니다.<sup>5</sup>

어렵게 만든 빛은 다루기도 어렵습니다. EUV는 공기에도 흡수되어서, 빛이 지나는 길을 전부 진공으로 만들어야 합니다.<sup>6</sup> 유리 렌즈도 빛을 삼켜 버리니 쓸 수 없습니다. 그래서 얇은 막을 100겹 넘게 쌓은 거울로 빛을 모읍니다.<sup>4</sup>

빛을 바꾸기 전에는 물을 넣었습니다. 렌즈와 웨이퍼 사이가 공기면 NA가 1을 넘지 못합니다. 2003년에 나온 액침 방식은 그 틈을 물로 채워 NA를 1.35까지 올렸습니다.<sup>4</sup> 덕분에 193nm 빛은 지금도 쓰입니다.

## High-NA, 넓은 대신 얕은 초점

파장은 그대로 두고 NA를 0.33에서 0.55로 키운 장비가 High-NA EUV입니다. 대신 초점이 맞는 깊이가 줄어듭니다. 벨기에 연구소 imec은 2021년에 이 깊이가 2분의 1에서 3분의 1로 줄 것이라고 계산했습니다. 얕은 초점 안에 들어오려면 감광막도 20nm보다 얇아야 합니다.<sup>7</sup> 얇아진 감광막은 전자현미경으로 봐도 흐릿해서 제대로 찍혔는지 재는 일까지 어려워집니다.<sup>7</sup>

그래도 양산은 시작됐습니다. ASML은 2026년 7월에 인텔 18A 공정의 일부 층을 High-NA로 찍은 제품이 나가고 있다고 발표했습니다. 노트북용 프로세서인 코어 울트라 시리즈 3(팬서 레이크) 가운데 일부입니다.<sup>8</sup> 칩 전체가 아니라 몇몇 층에만 쓰고, 두 회사 모두 그 층이 어디인지는 밝히지 않았습니다.<sup>8, 9</sup>

## 327대 가운데 48대

EUV는 여러 곳에서 연구했지만 너무 어렵고 비쌌습니다. ASML은 협력사들과 끝까지 개발을 이어 간 회사가 자신들뿐이었다고 설명합니다. 2006년에 연구용 시제품을 내보냈고, 첫 생산용 장비는 2013년에야 나갔습니다.<sup>6</sup> 광학계는 1980년대 후반부터 독일 자이스가 맡아 왔습니다.<sup>4</sup>

그런데 팔린 대수로는 EUV가 훨씬 적습니다. ASML이 2025년에 판 노광 장비 327대 가운데 EUV는 48대였습니다.<sup>10</sup> 최신 칩에도 굵은 무늬로 충분한 층이 있고, 그런 층에는 더 싼 장비를 씁니다.

EUV가 아닌 장비는 일본의 두 회사도 만듭니다.

<div class="table"><table><thead><tr><th></th><th>i선</th><th>KrF</th><th>ArF</th><th>ArF 액침</th><th>EUV</th></tr></thead><tbody><tr><td>니콘</td><td>있음</td><td>있음</td><td>있음</td><td>있음(38nm)</td><td>없음</td></tr><tr><td>캐논</td><td>있음</td><td>있음</td><td>있음</td><td>없음</td><td>없음</td></tr></tbody></table></div>

2026년 12월에 두 회사의 제품 목록을 보고 정리했습니다.<sup>11, 12</sup> 캐논은 무늬를 빛으로 쏘는 대신 도장처럼 눌러 찍는 나노임프린트 장비도 팝니다. 회사는 선폭 14nm까지 된다고 밝혔습니다.<sup>13</sup>

## 출처

1. [The basics of photolithography](https://www.asml.com/en/technology/lithography-principles), ASML, 2026년 12월 31일 확인
2. [Six crucial steps in semiconductor manufacturing](https://www.asml.com/en/news/stories/2021/semiconductor-manufacturing-process-steps), ASML, 2026년 12월 31일 확인
3. [The Rayleigh criterion](https://www.asml.com/en/technology/lithography-principles/rayleigh-criterion), ASML, 2026년 12월 31일 확인
4. [Lenses & mirrors](https://www.asml.com/en/technology/lithography-principles/lenses-and-mirrors), ASML, 2026년 12월 31일 확인
5. [Light & lasers](https://www.asml.com/en/technology/lithography-principles/light-and-lasers), ASML, 2026년 12월 31일 확인
6. [EUV lithography systems](https://www.asml.com/en/products/euv-lithography-systems), ASML, 2026년 12월 31일 확인
7. [High-NA EUVL: the next major step in lithography](https://www.imec-int.com/en/articles/high-na-euvl-next-major-step-lithography), imec, 2026년 12월 31일 확인
8. [High NA EUV reaches new readiness milestone with first high-volume Logic product](https://uk.finance.yahoo.com/news/high-na-euv-reaches-readiness-050100684.html), ASML 보도자료, 2026년 7월 15일
9. [Intel Foundry and ASML Accelerate Industry Readiness for High-NA EUV](https://www.intel.com/content/www/us/en/newsroom/news/intel-foundry/intel-foundry-asml-accelerate-industry-readiness-for-high-na-euv.html), Intel, 2026년 9월 7일
10. [2025 Annual Report, Financial performance](https://ourbrand.asml.com/m/419103cb23dfeaa4/original/asml-2025-annual-report-financial-performance-section.pdf), ASML, 2026년
11. [Semiconductor Lithography Systems Lineup](https://www.nikon.com/business/semi/lineup/), Nikon, 2026년 12월 31일 확인
12. [Semiconductor Lithography Equipment](https://global.canon/en/product/indtech/semicon/), Canon, 2026년 12월 31일 확인
13. [Canon launches FPA-1200NZ2C](https://global.canon/en/news/2023/20231013.html), Canon, 2023년 10월 13일
