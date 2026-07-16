const detectors = {
  TCD: {
    title: "TCD 灵敏度计算",
    note: "根据峰高、峰面积、流速、浓度和噪声计算 TCD 灵敏度与理论检测限。",
    inputs: [
      ["H", "平均峰高", "uV", 184753],
      ["A", "平均峰面积", "uV*s", 6273605],
      ["VL", "理想气体摩尔体积", "L/mol", 22.4],
      ["FC", "校正后流速", "mL/min", 30],
      ["M", "检测物质摩尔质量", "g/mol", 44],
      ["L", "进样体积", "mL", 1],
      ["c", "检测物质浓度", "ppm", 180000],
      ["N", "噪声", "uV", 15]
    ],
    repeat: [
      { name: "峰面积", values: [40301.8, 38607.3, 38618.8, 38110.8, 37385.5, 39459.4, 39030.5] },
      { name: "保留时间", values: [0.292, 0.3, 0.3, 0.3, 0.308, 0.292, 0.3] }
    ],
    formulas: [
      ["进样量 W", "c × M ÷ 1,000,000,000 ÷ VL"],
      ["TCD 灵敏度", "(A ÷ 1000 ÷ 60) × FC ÷ (W × 1000)"],
      ["理论检测限", "3 × N × c ÷ H"]
    ],
    compute(v) {
      const W = v.c * v.M / 1e9 / v.VL;
      const sensitivity = (v.A / 1000 / 60) * v.FC / (W * 1000);
      const lod = 3 * v.N * v.c / v.H;
      return [
        ["进样量", W, "g"],
        ["TCD 灵敏度", sensitivity, "mV*mL/mg"],
        ["理论检测限", lod, "ppm"]
      ];
    }
  },
  FID: {
    title: "FID 检测限计算",
    note: "按原表逻辑计算 FID 检测限、理论检测限、基线噪声与漂移电流。",
    inputs: [
      ["H", "平均峰高", "uV", 57850],
      ["A", "平均峰面积", "uV*s", 155125.014285714],
      ["VL", "理想气体摩尔体积", "L/mol", 22.4],
      ["FC", "校正后流速", "mL/min", 30],
      ["M", "检测物质摩尔质量", "g/mol", 16],
      ["L", "进样体积", "mL", 1],
      ["c", "检测物质浓度", "ppm", 104.61],
      ["N", "噪声", "uV", 20],
      ["U_noise", "基线噪声电压", "V", 0.00002],
      ["U_drift", "基线漂移电压", "V", 0.000073],
      ["R", "放大板高阻", "Ω", 10000000000]
    ],
    repeat: [
      { name: "峰面积", values: [156349, 155593.4, 154712.5, 156323.3, 155454.2, 152288.9, 155153.8] },
      { name: "保留时间", values: [0.933, 0.942, 0.942, 0.942, 0.942, 0.933, 0.933] }
    ],
    formulas: [
      ["进样量 W", "c × M × L ÷ 1,000,000,000 ÷ VL"],
      ["FID 检测限", "2 × N × W ÷ A"],
      ["理论检测限", "3 × N × c ÷ H"]
    ],
    compute(v) {
      const W = v.c * v.M * v.L / 1e9 / v.VL;
      const dfid = 2 * v.N * W / v.A;
      const lod = 3 * v.N * v.c / v.H;
      const noiseI = v.U_noise * 10 / v.R;
      const driftI = v.U_drift * 10 / v.R;
      return [
        ["进样量", W, "g"],
        ["FID 检测限", dfid, "g/s"],
        ["理论检测限", lod, "ppm"],
        ["基线噪声电流", noiseI, "A"],
        ["基线漂移电流", driftI, "A"]
      ];
    }
  },
  PDD: {
    title: "PDD 检测限计算",
    note: "根据峰高、噪声、摩尔质量、浓度、定量环体积、峰面积和流量计算 PDD 检测限。",
    inputs: [
      ["H", "峰高", "uV", 12276],
      ["N", "噪声", "uV", 20],
      ["M", "摩尔质量", "g/mol", 78],
      ["VL", "体积摩尔分数", "mL/mol", 22400],
      ["c", "浓度", "ppm", 0.2],
      ["v", "定量环体积", "mL", 1],
      ["A", "峰面积", "uV*s", 151868],
      ["F", "柱出口流速", "mL/s", 0.5]
    ],
    repeat: [
      { name: "峰面积", values: [350798, 347166, 349849.3, 344221, 341786, 341109, 346229.5] }
    ],
    formulas: [
      ["D 检测限", "(2 × N × M × v × c × 0.000001) ÷ (A × F × VL)"],
      ["ppb 检测限", "(2 × N × c × v × 1000) ÷ (A × F)"],
      ["理论检测限", "3 × N × c × 1000 ÷ H"]
    ],
    compute(v) {
      const d = (2 * v.N * v.M * v.v * v.c * 0.000001) / (v.A * v.F * v.VL);
      const ppb = (2 * v.N * v.c * v.v * 1000) / (v.A * v.F);
      const theory = 3 * v.N * v.c * 1000 / v.H;
      return [
        ["D 检测限", d, "g/mL"],
        ["检测限", ppb, "ppb"],
        ["理论检测限", theory, "ppb"]
      ];
    }
  },
  FPD: {
    title: "FPD 检测限计算",
    note: "按硫化物组分折算总硫，以峰高、噪声、峰宽和进样量计算 FPD 检测限。",
    inputs: [
      ["N", "噪声", "uV", 20],
      ["H", "峰高", "uV", 1082945],
      ["ns", "响应指数", "", 1],
      ["Wq", "硫峰高 1/4 处峰宽", "s", 1.8],
      ["VL", "理想气体摩尔体积", "L/mol", 22.4],
      ["L", "进样体积", "mL", 1]
    ],
    compounds: [
      ["硫化氢", 9.00, 34],
      ["二硫化碳", 5.03, 76],
      ["甲硫醇", 6.09, 48],
      ["甲硫醚", 6.10, 62],
      ["二甲基二硫醚", 6.24, 94]
    ],
    repeat: [],
    formulas: [
      ["折算总硫", "Σ(分子量 × 浓度 ÷ 34)"],
      ["质量浓度 Cm", "总硫 ÷ 1,000,000,000"],
      ["FPD 检测限", "√((2 × N × W²) ÷ (H × W1/4²)) ÷ 1000"]
    ],
    compute(v, compounds) {
      const totalSulfur = compounds.reduce((sum, item) => sum + item.ppm * item.mw / 34, 0);
      const cm = totalSulfur / 1e9;
      const injection = v.L * cm;
      const dfpd = Math.sqrt((2 * v.N * injection * injection) / (v.H * v.Wq * v.Wq)) / 1000;
      const totalPpm = totalSulfur * v.VL / 34;
      return [
        ["总硫", totalSulfur, "ppm"],
        ["折算体积浓度", totalPpm, "ppm"],
        ["质量浓度", cm, "mg/mL"],
        ["进样量", injection, "mg"],
        ["FPD 检测限", dfpd, "g/s"]
      ];
    }
  }
};

let active = "TCD";
let values = {};
let compounds = [];

const tabButtons = document.querySelectorAll(".tab");
const detectorChip = document.getElementById("detectorChip");
const detectorTitle = document.getElementById("detectorTitle");
const detectorNote = document.getElementById("detectorNote");
const metricsEl = document.getElementById("metrics");
const inputsEl = document.getElementById("inputs");
const detailTableEl = document.getElementById("detailTable");
const detailTitleEl = document.getElementById("detailTitle");
const detailHintEl = document.getElementById("detailHint");
const formulaListEl = document.getElementById("formulaList");
const resetButton = document.getElementById("resetButton");

function resetState() {
  const detector = detectors[active];
  values = {};
  detector.inputs.forEach(([key, , , value]) => {
    values[key] = value;
  });
  compounds = (detector.compounds || []).map(([name, ppm, mw]) => ({ name, ppm, mw }));
}

function numberFormat(value) {
  if (!Number.isFinite(value)) return "-";
  const abs = Math.abs(value);
  if (abs > 0 && abs < 0.0001) return value.toExponential(4);
  if (abs >= 100000) return value.toLocaleString("zh-CN", { maximumFractionDigits: 2 });
  if (abs >= 100) return value.toLocaleString("zh-CN", { maximumFractionDigits: 3 });
  return value.toLocaleString("zh-CN", { maximumFractionDigits: 6 });
}

function average(list) {
  return list.reduce((sum, value) => sum + value, 0) / list.length;
}

function stdev(list) {
  const avg = average(list);
  const variance = list.reduce((sum, value) => sum + Math.pow(value - avg, 2), 0) / (list.length - 1);
  return Math.sqrt(variance);
}

function render() {
  const detector = detectors[active];
  detectorChip.textContent = active;
  detectorTitle.textContent = detector.title;
  detectorNote.textContent = detector.note;

  renderInputs(detector);
  renderMetrics(detector);
  renderDetails(detector);
  renderFormulas(detector);
}

function renderInputs(detector) {
  inputsEl.innerHTML = "";
  detector.inputs.forEach(([key, label, unit]) => {
    const field = document.createElement("div");
    field.className = "field";
    field.innerHTML = `
      <label>
        <span class="field-symbol">${key}</span>
        <span>${unit || "无单位"}</span>
      </label>
      <input type="number" step="any" value="${values[key]}" data-key="${key}" aria-label="${label}">
      <small>${label}</small>
    `;
    inputsEl.appendChild(field);
  });

  if (detector.compounds) {
    const compoundBox = document.createElement("div");
    compoundBox.className = "field";
    compoundBox.style.gridColumn = "1 / -1";
    compoundBox.innerHTML = `<label><span class="field-symbol">硫组分</span><span>ppm / g·mol⁻¹</span></label>`;
    compounds.forEach((item, index) => {
      const row = document.createElement("div");
      row.className = "compound-row";
      row.innerHTML = `
        <span>${item.name}</span>
        <input type="number" step="any" value="${item.ppm}" data-compound="${index}" data-part="ppm" aria-label="${item.name} 浓度">
        <input type="number" step="any" value="${item.mw}" data-compound="${index}" data-part="mw" aria-label="${item.name} 分子量">
      `;
      compoundBox.appendChild(row);
    });
    inputsEl.appendChild(compoundBox);
  }

  inputsEl.querySelectorAll("input[data-key]").forEach((input) => {
    input.addEventListener("input", (event) => {
      values[event.target.dataset.key] = Number(event.target.value);
      renderMetrics(detector);
      renderDetails(detector);
    });
  });

  inputsEl.querySelectorAll("input[data-compound]").forEach((input) => {
    input.addEventListener("input", (event) => {
      const index = Number(event.target.dataset.compound);
      const part = event.target.dataset.part;
      compounds[index][part] = Number(event.target.value);
      renderMetrics(detector);
    });
  });
}

function renderMetrics(detector) {
  const computed = detector.compute(values, compounds);
  metricsEl.innerHTML = computed.map(([label, value, unit]) => `
    <div class="metric">
      <div class="metric-label">${label}</div>
      <div class="metric-value">${numberFormat(value)}<span class="metric-unit">${unit}</span></div>
    </div>
  `).join("");
}

function renderDetails(detector) {
  if (active === "FPD") {
    detailTitleEl.textContent = "硫组分折算";
    detailHintEl.textContent = "浓度和分子量可在输入区编辑，总硫会实时重算。";
    detailTableEl.innerHTML = `
      <table>
        <thead><tr><th>组分</th><th>浓度 ppm</th><th>分子量</th><th>折算值</th></tr></thead>
        <tbody>
          ${compounds.map((item) => `<tr><td>${item.name}</td><td>${numberFormat(item.ppm)}</td><td>${numberFormat(item.mw)}</td><td>${numberFormat(item.ppm * item.mw / 34)}</td></tr>`).join("")}
        </tbody>
      </table>
    `;
    return;
  }

  detailTitleEl.textContent = "重复性数据";
  detailHintEl.textContent = "显示原表中 7 次进样的平均值、标准偏差和 RSD。";
  detailTableEl.innerHTML = `
    <table>
      <thead>
        <tr><th>项目</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th><th>7</th><th>平均值</th><th>标准偏差</th><th>RSD</th></tr>
      </thead>
      <tbody>
        ${detector.repeat.map((row) => {
          const avg = average(row.values);
          const sd = stdev(row.values);
          const rsd = sd / avg;
          return `<tr><td>${row.name}</td>${row.values.map((value) => `<td>${numberFormat(value)}</td>`).join("")}<td>${numberFormat(avg)}</td><td>${numberFormat(sd)}</td><td>${numberFormat(rsd * 100)}%</td></tr>`;
        }).join("")}
      </tbody>
    </table>
  `;
}

function renderFormulas(detector) {
  formulaListEl.innerHTML = detector.formulas.map(([title, formula]) => `
    <div class="formula-item">
      <strong>${title}</strong>
      <code>${formula}</code>
    </div>
  `).join("");
}

tabButtons.forEach((button) => {
  button.addEventListener("click", () => {
    active = button.dataset.tab;
    tabButtons.forEach((tab) => tab.classList.toggle("is-active", tab === button));
    resetState();
    render();
  });
});

resetButton.addEventListener("click", () => {
  resetState();
  render();
});

resetState();
render();
