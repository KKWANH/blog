---
title: 노광
subtitle: 빛으로 회로 무늬를 웨이퍼에 옮기는 단계입니다. 칩을 얼마나 작게 만들 수 있는지가 여기서 정해집니다.
lang: ko
showToc: true
draft: true
---

## 무슨 일을 하나

[직접 쓰기: 노광을 처음 듣는 친구에게 설명한다면? 사진 인화나 판화처럼 관호에게 와닿는 비유로 세 문장]

- 받는 것: 표면에 박막을 입히고 감광막을 바른 웨이퍼
- 넘기는 것: 회로 무늬대로 감광막이 남은 웨이퍼. 다음은 [식각](/notes/semiconductor/process/etch)입니다.

## 어떻게 하나

```drawing
litho
```

1. **감광막 바르기.** 빛을 받으면 성질이 변하는 막을 웨이퍼에 입힙니다. 빛을 받은 곳이 잘 녹게 되면 양성, 반대로 단단해지면 음성이라고 합니다. 해상도가 높은 양성을 더 많이 씁니다.<sup>1</sup>
2. **빛 쪼이기.** 회로 도면이 그려진 마스크(레티클)에 빛을 통과시키고, 렌즈나 거울로 무늬를 줄여 감광막에 맺히게 합니다.<sup>2</sup>
3. **조금 옮겨 반복하기.** 한 칸을 찍으면 웨이퍼를 살짝 움직여 같은 무늬를 또 찍습니다.<sup>2</sup>
4. **현상.** 웨이퍼를 굽고 현상액으로 씻으면 녹기 쉬운 부분이 사라지고 무늬가 드러납니다.<sup>1</sup>

## 얼마나 작게 그릴 수 있나

그릴 수 있는 가장 작은 크기(CD)는 레일리 식으로 셈합니다.<sup>3</sup>

> CD = k1 × λ ÷ NA

- **λ(파장)** 은 빛의 물결 길이입니다. 짧을수록 작게 그립니다.
- **NA(개구수)** 는 렌즈나 거울이 빛을 얼마나 넓게 모으는지입니다. 클수록 작게 그립니다.
- **k1** 은 공정이 얼마나 정교한지를 나타내는 값입니다. 0.25가 물리적인 한계입니다.<sup>3</sup>

장비 업체가 밝힌 해상도를 이 식에 넣어 k1을 거꾸로 계산하면 한계에 얼마나 가까운지 보입니다. 마지막 열은 제가 계산한 값입니다.

<div class="table"><table><thead><tr><th>방식</th><th>파장</th><th>NA</th><th>해상도</th><th>계산한 k1</th></tr></thead><tbody><tr><td>ArF 액침</td><td>193nm</td><td>1.35</td><td>38nm</td><td>0.27</td></tr><tr><td>EUV</td><td>13.5nm</td><td>0.33</td><td>13nm</td><td>0.32</td></tr><tr><td>High-NA EUV</td><td>13.5nm</td><td>0.55</td><td>8nm</td><td>0.33</td></tr></tbody></table></div>

파장과 NA, 해상도는 ASML이 공개한 값입니다.<sup>4, 5, 6</sup>

[직접 쓰기: 표를 보고 알 수 있는 것. ArF 액침은 왜 한계에 거의 닿았다고 말할 수 있는지]

## 빛은 어떻게 짧아졌나

```chart
{"title": "노광에 쓰는 빛의 파장", "unit": "nm", "source": "ASML, Light & lasers", "rows": [["g선(수은등)", 436], ["i선(수은등)", 365], ["KrF 레이저", 248], ["ArF 레이저", 193], ["EUV", 13.5]]}
```

수은등에서 레이저로, 다시 플라스마로 광원 자체가 바뀌었습니다. EUV 장비는 지름 25µm쯤 되는 녹은 주석 방울을 레이저로 두 번 때립니다. 첫 번째로 납작하게 펴고, 두 번째로 증발시켜 빛을 내는 플라스마로 만듭니다. 이 일을 1초에 5만 번 되풀이합니다.<sup>5</sup>

2003년에는 빛을 바꾸지 않고 해상도를 올리는 길도 나왔습니다. 렌즈와 웨이퍼 사이를 물로 채우는 액침 방식입니다. 물이 없으면 NA가 1을 넘을 수 없는데, 물을 넣어 1.35까지 올렸습니다.<sup>4</sup>

## 무엇이 어렵나

- **EUV는 거의 모든 물질에 흡수됩니다.** 공기에도 흡수되어 빛이 지나는 길 전체를 진공으로 만듭니다.<sup>6</sup> 렌즈를 쓸 수 없어서, 얇은 막을 100겹 넘게 쌓은 거울로 빛을 모읍니다.<sup>4</sup>
- **NA를 키우면 초점이 맞는 깊이가 얕아집니다.** imec은 High-NA에서 초점 깊이가 지금의 2분의 1에서 3분의 1로 줄 것으로 계산했습니다. 그래서 감광막도 20nm보다 얇아져야 합니다.<sup>7</sup>
- **막이 얇아지면 재기도 어렵습니다.** 남는 물질이 적어 전자현미경에서 무늬가 흐리게 보입니다.<sup>7</sup>

[직접 쓰기: 이 가운데 가장 놀라웠던 것 하나와 이유]

## 어떤 회사가 있나

EUV는 여러 곳에서 연구했지만 어렵고 비싸서 끝까지 개발을 이어 간 회사는 ASML뿐이었다고 이 회사는 설명합니다. 첫 EUV 장비는 2006년 8월에 나갔습니다.<sup>6</sup> 광학계는 1980년대 후반부터 독일 자이스(ZEISS)가 맡아 왔습니다.<sup>4</sup> 감광막은 후지필름, JSR 같은 회사가 만듭니다.<sup>1</sup>

[확인 필요: 니콘과 캐논의 노광 장비가 지금 어느 공정에 쓰이는지. 두 회사의 공식 자료로 확인]

2025년 ASML은 노광 장비 327대를 팔았고 그중 48대가 EUV입니다. 2024년에는 418대 가운데 44대였습니다.<sup>8</sup>

## 새로 나온 기술

**High-NA EUV.** NA를 0.33에서 0.55로 올린 장비입니다. 첫 장비는 2023년 12월에 나갔고, ASML은 2025~2026년에 양산에 쓰일 것으로 예상했습니다.<sup>6</sup>

[확인 필요: 2026년 말 현재 High-NA로 실제 양산을 시작한 회사가 있는지]

## 출처

1. [Six crucial steps in semiconductor manufacturing](https://www.asml.com/en/news/stories/2021/semiconductor-manufacturing-process-steps), ASML, 2026년 12월 31일 확인
2. [The basics of photolithography](https://www.asml.com/en/technology/lithography-principles), ASML, 2026년 12월 31일 확인
3. [Rayleigh criterion](https://www.asml.com/technology/lithography-principles/rayleigh-criterion), ASML, 2026년 12월 31일 확인
4. [Lenses & mirrors](https://www.asml.com/en/technology/lithography-principles/lenses-and-mirrors), ASML, 2026년 12월 31일 확인
5. [Light & lasers](https://www.asml.com/en/technology/lithography-principles/light-and-lasers), ASML, 2026년 12월 31일 확인
6. [EUV lithography systems](https://www.asml.com/en/products/euv-lithography-systems), ASML, 2026년 12월 31일 확인
7. [High-NA EUVL: the next major step in lithography](https://www.imec-int.com/en/articles/high-na-euvl-next-major-step-lithography), imec, 2026년 12월 31일 확인
8. [2025 Annual Report, Financial performance](https://ourbrand.asml.com/m/419103cb23dfeaa4/original/asml-2025-annual-report-financial-performance-section.pdf), ASML, 2026년
