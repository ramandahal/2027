# 019 — The Mathematics of Tomorrow: Linear and Exponential Growth
Master Skill V1.0 | Cycle 001 | MT-9-MATH-001 | Grade 9 Algebra I | Ages 14–15
Draft 0.1.0; founder approval pending; unpublished; production testing pending.
Prerequisite: Lesson 017 linear relationships. Core 50 minutes; extension 20 minutes.
Target CCSS HSF-LE.A.1a–c, HSF-LE.A.2, HSF-LE.B.5; pending authoritative verification https://www.thecorestandards.org/Math/Content/HSF/LE/. High-school standards are not nationally assigned to a single grade; Grade 9 placement is curricular.

## Learn (8 min)
Teacher narration: Imagine two fictional research stations tracking samples. Both begin with 100 samples. Station A adds 50 each day; B increases its count by 50% each day in an ideal mathematical model. Which grows faster? Predict before calculating. Constant differences identify linear growth, constant positive ratios identify exponential growth in equally spaced intervals. Define L(t)=100+50t, E(t)=100(1.5)^t, integer days t>=0. Explain initial value, additive rate, multiplicative factor, and percent growth. Models are idealized, not biological forecasts; fractional modeled counts can be interpreted as expected quantities.
Table day 0,1,2,3,4: L=100,150,200,250,300; E=100,150,225,337.5,506.25. At day 1 both equal; at day 2 exponential exceeds linear. Equal first-step change does not imply equal subsequent changes.

## Discover (12 min): Japanese structured problem solving
Hatsumon: choose a model for a fictional sample archive, and defend the prediction for day 4. Kikan-shido: observe student tables, repeated addition/multiplication and graphs before offering hints. Neriage: compare representations and discuss why ratios and differences behave differently. Bansho: board columns day, linear, exponential, differences, ratios; allow students to identify patterns. Monozukuri: construct a graph by hand; Kaizen: revise the prediction using evidence. Jugyo Kenkyu: record anonymous aggregate misconceptions for teacher review, not student-identifying data.

## Build (15 min): growth laboratory
Controls: initial amount P integer 10–200, linear increment d integer 0–100, exponential growth rate r 0–100% in 5% steps, day t integer 0–10. L=P+d*t, E=P*(1+r/100)**t. Separate decay mode r=-50 to 0% in 5% steps. Default P=100,d=50,r=50,t=4. Show live table day 0 through selected day and graph both series on same labeled axes with zero baseline, linear y axis and dynamic maximum >= all values; show exact underlying values, display rounded to two decimals only. Use distinct line patterns and labels, readable table alternative, keyboard/touch controls. Prediction before reveal; reset; compare rates and first integer day E>L via bounded scan 0..10, label no crossing in range if absent. Do not assume every exponential model grows or eventually wins when r<=0. Optional logarithmic display must be clearly labeled, never default.
Challenge A: P=100,d=30,r=20%; day 3 L=190 E=172.8; day 5 L=250 E=248.832; day 6 L=280 E=298.5984 (first strict crossover day 6). Challenge B: 200 units decay 25% each interval; after 2 intervals 112.5, factor .75. No claims about real investment returns.
Physical workshop: graph paper, ruler, two colored pencils plus distinct line styles; construct tables from 50+20t and 50(1.4)^t for t=0..5; compare differences and ratios before drawing. Discuss discrete versus continuous domains.

## Enjoy and master (15 min)
Guided practice with feedback: sequence 20,30,40 is linear (+10); 20,30,45 is exponential (x1.5); 80(0.9)^t decreases 10% per interval; in 40(1.2)^t initial value 40, growth 20%.
Independent knowledge (hide answers until submission): (1) classify 12,18,27: exponential; (2) equation for initial 70 plus 8/day: 70+8t; (3) equation for initial 70 increasing 8%/day: 70(1.08)^t; (4) value of 160(0.5)^2: 40; (5) interpret 1.15 in 300(1.15)^t: 15% growth per interval. Fresh variants on retry, require all five correct on a fresh attempt.
Application: infer model from table t=0,1,2,3; values 80,100,125,156.25. Answer 80(1.25)^t, predict t=4=195.3125. Explain constant ratio.
Problem solving: compare 60+24t and 60(1.3)^t for t=0..8. First strict crossover t=4. Student must show day-by-day evidence; teacher key: t=0 equal, t=1 84 vs 78, t=2 108 vs 101.4, t=3 132 vs 131.82, t=4 156 vs 171.366.
Reflection: explain why 10% growth is not adding 10 units; cite one numerical example and limitation of constant growth assumptions. Rubric: correct claim, evidence, limitation. All four competencies independently required, no award for quiz alone.
Guided pathway: whole numbers, repeated operations, partially filled tables, optional narration. Core: percent factors, equations, graph interpretation and model comparison. Advanced: fractional-time modeling with explicit assumptions, compare doubling times, distinguish growth rate from amount added. No logarithms required.

## Learning Passport and Museum
Use existing shared engine after inspecting API. Local record: schemaVersion 1, lessonId MT-9-MATH-001, cycle 1, version, competencies knowledge/application/problemSolving/reflection booleans, evidence model classification, equation construction, crossover verification, interpretation rubric, derived mastered. Store only bounded structured numerical responses and rubric outcomes, no names, accounts, telemetry or personal free text. Validate import/export/reset, deduplicate exhibit by lesson ID, do not describe local records as authenticated credentials.
Exhibit 019: The Gallery of Growth, anonymous paired graphs, parameters, crossover day and model limitation from approved choices. Certificate: Junior Growth Modeler, unlock only after all competencies.

## Production handoff
ChatGPT Work: inspect registry, interaction standard and shared engine; implement site/my-teacher/lessons/MT-9-MATH-001.html with deterministic calculations, independent assessment variants, graph/table synchronization, prediction gate, keyboard/touch, reduced motion, optional narration, responsive mobile/desktop/TV. Implement /livechange, /predict, /mindmap, /eli10 and /stickynotes where relevant. Test zero growth, negative growth, ties, absent crossover, rounding, maximum bounds, import validation, duplicate awards and independent rubric gates. Preserve existing files and approval gates; no deployment.
Gemini: independently verify standards and all examples, graph scales, growth/decay factors, crossover calculations, discrete domain, accessibility and pedagogy. Return GREEN/YELLOW/RED with sources and corrections; no deployment.
Next design 020 Grade 9 Science, after checking progress.
