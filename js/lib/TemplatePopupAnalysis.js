class VerticalTableParser {
  constructor() {
    this.currentTemplate = null;
    this.formData = {};
    this.eventListeners = {};
    this.tableStructure = []; // 存储表格结构数据
  }

  /**
   * 加载并解析指定的HTML模板，转换为竖向表格
   * @param {string} templateId 模板ID
   * @param {HTMLElement} container 容器元素
   */
  loadTemplate(templateId, container) {
    const templateElement = document.getElementById(templateId);
    if (!templateElement) {
      console.error(`模板${templateId}不存在`);
      return;
    }

    this.currentTemplate = templateElement;
    this.formData = {};
    this.clearEventListeners();
    this.tableStructure = [];

    // 解析原始表格结构
    const table = templateElement.querySelector('table');
    this.parseTableStructure(table);
    
    // 生成竖向表格并渲染
    const verticalTable = this.generateVerticalTable();
    container.innerHTML = '';
    container.appendChild(verticalTable);
    
    // 初始化事件
    this.initEventListeners(container);
  }

  /**
   * 解析原始表格结构，存储单元格数据
   * @param {HTMLElement} table 原始表格元素
   */
  parseTableStructure(table) {
    const rows = table.querySelectorAll('tr');
    const structure = [];
    
    rows.forEach((row, rowIndex) => {
      const cells = row.querySelectorAll('td, th');
      const rowData = [];
      
      cells.forEach((cell, cellIndex) => {
        // 存储单元格所有信息
        rowData.push({
          rowIndex,
          cellIndex,
          tag: cell.tagName,
          text: cell.textContent.trim(),
          colspan: parseInt(cell.getAttribute('colspan') || 1),
          rowspan: parseInt(cell.getAttribute('rowspan') || 1),
          score: cell.getAttribute('score') ? parseInt(cell.getAttribute('score')) : null,
          isradio: cell.getAttribute('isradio'),
          groupradio: cell.getAttribute('groupradio'),
          isgou: cell.getAttribute('isgou'),
          checktype: cell.getAttribute('checktype'),
          toggleModal: cell.getAttribute('toggle-modal'),
          target: cell.getAttribute('target'),
          style: cell.style.cssText,
          className: cell.className,
          input: cell.querySelector('input, select') ? this.parseInput(cell.querySelector('input, select')) : null
        });
      });
      
      structure.push(rowData);
    });
    
    this.tableStructure = structure;
  }

  /**
   * 解析输入元素
   * @param {HTMLElement} input 输入元素
   * @returns {Object} 输入元素信息
   */
  parseInput(input) {
    const attributes = {};
    Array.from(input.attributes).forEach(attr => {
      attributes[attr.name] = attr.value;
    });
    
    return {
      type: input.tagName === 'INPUT' ? input.type : 'select',
      name: input.name,
      value: input.value,
      id: input.id,
      attributes: attributes,
      options: input.tagName === 'SELECT' ? Array.from(input.options).map(option => ({
        value: option.value,
        text: option.text,
        attributes: Array.from(option.attributes).reduce((attrs, attr) => {
          attrs[attr.name] = attr.value;
          return attrs;
        }, {})
      })) : null
    };
  }

  /**
   * 生成竖向表格
   * @returns {HTMLElement} 竖向表格元素
   */
  generateVerticalTable() {
    const table = document.createElement('table');
    table.className = 'vertical-form-table';
    table.style.border-collapse = 'collapse';
    table.style.width = '100%';
    table.style.maxWidth = '800px';
    table.style.margin = '0 auto';
    
    const tbody = document.createElement('tbody');
    table.appendChild(tbody);
    
    // 找出所有有输入项的单元格作为竖向表格的行
    const inputCells = this.collectInputCells();
    
    // 为每个输入项创建一行
    inputCells.forEach((cell, index) => {
      const row = document.createElement('tr');
      row.style.borderBottom = '1px solid #ddd';
      
      // 左侧标签单元格
      const labelCell = document.createElement('td');
      labelCell.style.padding = '10px';
      labelCell.style.backgroundColor = '#f5f7fa';
      labelCell.style.fontWeight = 'bold';
      labelCell.style.borderRight = '1px solid #ddd';
      labelCell.innerHTML = this.getCellLabel(cell);
      row.appendChild(labelCell);
      
      // 右侧输入单元格
      const inputCell = document.createElement('td');
      inputCell.style.padding = '10px';
      inputCell.style.textAlign = 'center';
      
      // 创建输入元素
      if (cell.input) {
        const inputElement = this.createInputElement(cell);
        inputCell.appendChild(inputElement);
      } else {
        // 处理没有输入但有分数的单元格
        if (cell.score !== null) {
          const checkbox = document.createElement('input');
          checkbox.type = cell.checktype === 'checkbox' || cell.isgou ? 'checkbox' : 
                         (cell.isradio || cell.groupradio ? 'radio' : 'checkbox');
          checkbox.name = `group_${cell.isradio || cell.groupradio || 'default'}`;
          checkbox.value = cell.score;
          checkbox.dataset.score = cell.score;
          checkbox.dataset.group = cell.isradio || cell.groupradio;
          
          inputCell.appendChild(checkbox);
          inputCell.appendChild(document.createTextNode(` (${cell.score}分)`));
        }
      }
      
      // 添加模态框触发功能
      if (cell.toggleModal) {
        inputCell.style.cursor = 'pointer';
        inputCell.dataset.toggleModal = cell.toggleModal;
        inputCell.dataset.target = cell.target;
        inputCell.classList.add('modal-trigger');
      }
      
      row.appendChild(inputCell);
      tbody.appendChild(row);
    });
    
    // 添加总分行
    const totalRow = document.createElement('tr');
    totalRow.style.backgroundColor = '#eaf4ff';
    
    const totalLabelCell = document.createElement('td');
    totalLabelCell.style.padding = '10px';
    totalLabelCell.style.fontWeight = 'bold';
    totalLabelCell.style.borderRight = '1px solid #ddd';
    totalLabelCell.textContent = '总分';
    totalRow.appendChild(totalLabelCell);
    
    const totalValueCell = document.createElement('td');
    totalValueCell.style.padding = '10px';
    totalValueCell.style.textAlign = 'center';
    
    const totalInput = document.createElement('input');
    totalInput.type = 'text';
    totalInput.name = 'totalScore';
    totalInput.id = 'totalScore';
    totalInput.readOnly = true;
    totalInput.style.width = '80px';
    totalInput.style.textAlign = 'center';
    totalInput.style.padding = '5px';
    totalValueCell.appendChild(totalInput);
    
    const calculateBtn = document.createElement('button');
    calculateBtn.textContent = '计算总分';
    calculateBtn.style.marginLeft = '10px';
    calculateBtn.style.padding = '5px 10px';
    calculateBtn.addEventListener('click', () => this.calculateTotalScore());
    totalValueCell.appendChild(calculateBtn);
    
    totalRow.appendChild(totalValueCell);
    tbody.appendChild(totalRow);
    
    // 添加风险等级行
    const riskRow = document.createElement('tr');
    riskRow.style.backgroundColor = '#eaf4ff';
    
    const riskLabelCell = document.createElement('td');
    riskLabelCell.style.padding = '10px';
    riskLabelCell.style.fontWeight = 'bold';
    riskLabelCell.style.borderRight = '1px solid #ddd';
    riskLabelCell.textContent = '风险等级';
    riskRow.appendChild(riskLabelCell);
    
    const riskValueCell = document.createElement('td');
    riskValueCell.style.padding = '10px';
    riskValueCell.style.textAlign = 'center';
    
    const riskSelect = document.createElement('select');
    riskSelect.name = 'riskLevel';
    riskSelect.id = 'riskLevel';
    riskSelect.style.width = '150px';
    riskSelect.style.padding = '5px';
    riskValueCell.appendChild(riskSelect);
    
    riskRow.appendChild(riskValueCell);
    tbody.appendChild(riskRow);
    
    return table;
  }

  /**
   * 收集所有包含输入项的单元格
   * @returns {Array} 输入项单元格数组
   */
  collectInputCells() {
    const inputCells = [];
    
    this.tableStructure.forEach(row => {
      row.forEach(cell => {
        if (cell.input || cell.score !== null || cell.checktype) {
          inputCells.push(cell);
        }
      });
    });
    
    return inputCells;
  }

  /**
   * 获取单元格的标签文本
   * @param {Object} cell 单元格数据
   * @returns {string} 标签文本
   */
  getCellLabel(cell) {
    // 尝试从相关标题行获取标签
    if (cell.rowIndex > 0) {
      for (let i = cell.rowIndex - 1; i >= 0; i--) {
        const headerCell = this.tableStructure[i].find(c => 
          c.cellIndex <= cell.cellIndex && 
          c.cellIndex + c.colspan > cell.cellIndex &&
          c.rowIndex + c.rowspan > cell.rowIndex
        );
        
        if (headerCell && headerCell.text) {
          return `${headerCell.text}: ${cell.text}`;
        }
      }
    }
    
    return cell.text || `项目 ${cell.rowIndex}-${cell.cellIndex}`;
  }

  /**
   * 创建输入元素
   * @param {Object} cell 单元格数据
   * @returns {HTMLElement} 输入元素
   */
  createInputElement(cell) {
    let element;
    
    if (cell.input.type === 'select') {
      element = document.createElement('select');
      if (cell.input.options) {
        cell.input.options.forEach(option => {
          const optElement = document.createElement('option');
          optElement.value = option.value;
          optElement.textContent = option.text;
          element.appendChild(optElement);
        });
      }
    } else {
      // 判断输入类型：单选/多选/文本
      const inputType = cell.checktype === 'checkbox' || cell.isgou ? 'checkbox' :
                       (cell.isradio || cell.groupradio ? 'radio' : cell.input.type);
      
      element = document.createElement('input');
      element.type = inputType;
      
      // 处理单选组
      if (inputType === 'radio') {
        element.name = cell.isradio || cell.groupradio;
        element.dataset.group = cell.isradio || cell.groupradio;
      }
    }
    
    // 设置属性
    element.name = cell.input.name;
    element.id = cell.input.id;
    element.value = cell.input.value;
    element.dataset.score = cell.score;
    
    // 添加事件监听
    element.addEventListener('change', (e) => this.handleInputChange(e, cell));
    
    return element;
  }

  /**
   * 处理输入变化
   * @param {Event} e 事件对象
   * @param {Object} cell 单元格数据
   */
  handleInputChange(e, cell) {
    const input = e.target;
    const value = input.type === 'checkbox' ? input.checked : input.value;
    
    this.formData[input.name] = {
      value,
      score: input.dataset.score ? parseInt(input.dataset.score) : 0,
      group: input.dataset.group
    };
    
    // 单选框处理：取消同组其他选项
    if (input.type === 'radio' && input.dataset.group) {
      document.querySelectorAll(`input[type="radio"][data-group="${input.dataset.group}"]`)
        .forEach(radio => {
          if (radio !== input) {
            delete this.formData[radio.name];
          }
        });
    }
  }

  /**
   * 计算总分
   */
  calculateTotalScore() {
    let totalScore = 0;
    
    Object.values(this.formData).forEach(item => {
      // 复选框只在选中时计算分数
      if ((item.value !== false && item.value !== '') && item.score) {
        totalScore += item.score;
      }
    });
    
    // 更新总分输入框
    const totalInput = document.getElementById('totalScore');
    if (totalInput) {
      totalInput.value = totalScore;
    }
    
    // 更新风险等级
    this.updateRiskLevel(totalScore);
    
    return totalScore;
  }

  /**
   * 更新风险等级
   * @param {number} totalScore 总分
   */
  updateRiskLevel(totalScore) {
    const riskSelect = document.getElementById('riskLevel');
    if (!riskSelect) return;
    
    // 清空现有选项
    riskSelect.innerHTML = '';
    
    // 根据不同模板设置风险等级选项
    let options = [];
    
    // 这里可以根据不同模板ID设置不同的风险等级范围
    if (this.currentTemplate.id.includes('template-1')) {
      options = [
        { value: '低风险', text: '≤24分 低风险' },
        { value: '中风险', text: '25-45分 中风险' },
        { value: '高风险', text: '≥46分 高风险' }
      ];
    } else if (this.currentTemplate.id.includes('template-2')) {
      options = [
        { value: '轻度危险', text: '22-25分 轻度危险' },
        { value: '中度危险', text: '17-21分 中度危险' },
        { value: '高度危险', text: '≤16分 高度危险' }
      ];
    } else {
      options = [
        { value: '低风险', text: '≤20分 低风险' },
        { value: '中风险', text: '21-45分 中风险' },
        { value: '高风险', text: '≥46分 高风险' }
      ];
    }
    
    // 添加选项并选中合适的等级
    options.forEach(option => {
      const optElement = document.createElement('option');
      optElement.value = option.value;
      optElement.textContent = option.text;
      
      // 检查是否匹配当前分数
      const scoreRange = option.text.match(/(\d+)-(\d+)|≤(\d+)|≥(\d+)/);
      if (scoreRange && this.isScoreInRange(totalScore, scoreRange)) {
        optElement.selected = true;
      }
      
      riskSelect.appendChild(optElement);
    });
  }

  /**
   * 判断分数是否在范围内
   * @param {number} score 分数
   * @param {Array} rangeMatch 正则匹配结果
   * @returns {boolean} 是否在范围内
   */
  isScoreInRange(score, rangeMatch) {
    if (rangeMatch[1] && rangeMatch[2]) { // 25-45形式
      return score >= parseInt(rangeMatch[1]) && score <= parseInt(rangeMatch[2]);
    } else if (rangeMatch[3]) { // ≤24形式
      return score <= parseInt(rangeMatch[3]);
    } else if (rangeMatch[4]) { // ≥46形式
      return score >= parseInt(rangeMatch[4]);
    }
    
    return false;
  }

  /**
   * 初始化事件监听
   * @param {HTMLElement} container 容器元素
   */
  initEventListeners(container) {
    // 模态框触发事件
    const modalTriggers = container.querySelectorAll('.modal-trigger');
    modalTriggers.forEach(trigger => {
      const listener = () => this.handleModalTrigger(trigger);
      trigger.addEventListener('click', listener);
      this.eventListeners[`modal-${trigger.dataset.target}`] = {
        element: trigger,
        event: 'click',
        listener
      };
    });
  }

  /**
   * 处理模态框触发
   * @param {HTMLElement} trigger 触发元素
   */
  handleModalTrigger(trigger) {
    const target = trigger.dataset.target;
    const input = trigger.querySelector('input, select');
    
    if (input) {
      // 这里可以替换为实际的模态框实现
      const measure = prompt(`请选择${target}的措施:`);
      if (measure) {
        input.value = measure;
        this.formData[input.name] = {
          value: measure,
          score: input.dataset.score ? parseInt(input.dataset.score) : 0
        };
      }
    }
  }

  /**
   * 清除事件监听
   */
  clearEventListeners() {
    Object.values(this.eventListeners).forEach(({element, event, listener}) => {
      element.removeEventListener(event, listener);
    });
    this.eventListeners = {};
  }
}

// 使用示例
// document.addEventListener('DOMContentLoaded', () => {
//   const parser = new VerticalTableParser();
//   const container = document.getElementById('form-container');
  
//   // 为不同模板的点击按钮添加事件
//   document.getElementById('load-template-1').addEventListener('click', () => {
//     parser.loadTemplate('template-1', container);
//   });
  
//   document.getElementById('load-template-2').addEventListener('click', () => {
//     parser.loadTemplate('template-2', container);
//   });
  
//   document.getElementById('load-template-3').addEventListener('click', () => {
//     parser.loadTemplate('template-3', container);
//   });
// });