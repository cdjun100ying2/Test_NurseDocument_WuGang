//打印表格
    // num 打印还是打印预览 conData 对象形式 传入需要的值 自定义 (自己添加的属性要在下面备注)
	// conData  title 标题  OrgName科室名字 
	// rightTitle 信息栏 key值传中文
	//isTwoFacePrint是否支持双面打印
	//tableName 一个页面多个表格打印需要用到 非必填 (需要打印的表格class名称 自定义)
    function lodopTable(num,conData,isTwoFacePrint,tableName){
		if (tableName) {
			//原始table 
			var table = document.getElementsByClassName(`${tableName}`)[0]
		}else{
			//原始table 
			var table = document.getElementsByClassName('tablePrin')[0]
		}
	   if(table.getElementsByTagName("thead")){
		   var thead = table.getElementsByTagName("thead")[0]
		   var clnThead = thead.cloneNode(true)
		   document.getElementsByClassName("colneTable")[0].appendChild(clnThead)
	   }
        var tbody = table.getElementsByTagName("tbody")[0]
		var clnTbody = tbody.cloneNode(true)
		console.log(document.getElementsByClassName("colneTable")[0]);
		document.getElementsByClassName("colneTable")[0].appendChild(clnTbody)

		var elTableFooter = document.getElementsByClassName("el-table__footer")[0]
		// var elTableFooter = table.getElementsByClassName("el-table__footer")[0]
		if (elTableFooter) {
			var elTabelFooterTbody = elTableFooter.getElementsByTagName("tbody")[0].children
		
			for (let i = 0; i < elTabelFooterTbody.length; i++) {
				
				elTabelFooterTbody[i].removeChild(elTabelFooterTbody[i].getElementsByTagName("th")[0]);
				
				var clnTabelFooterTbody = elTabelFooterTbody[i].cloneNode(true)
				document.getElementsByClassName("colneTable")[0].getElementsByTagName("tbody")[0].appendChild(clnTabelFooterTbody)
			}
		}
		
		var printTable = document.getElementsByClassName("printTable")[0]
		// var printTable = table;
        var printTableTbody = printTable.getElementsByTagName("tbody")[0]

		var tbodyChild = printTableTbody.children
		// 循环tbody的子元素
		for (let i = 0; i < tbodyChild.length; i++) {
			var tbodyTrChild = tbodyChild[i].children
			//循环tbody子元素的子元素
			for (let a = 0; a < tbodyTrChild.length; a++) {
				let text
				text = this.xhTbodySpan(tbodyTrChild[a])
				tbodyTrChild[a].innerHTML = text
				tbodyTrChild[a].style = "text-align:center;width:80px;word-break: break-all;padding:5px 0;font-size:15px;font-style:normal"
			}
		}
        
		LODOP = getLodop()
		LODOP.PRINT_INIT("");
		LODOP.SET_PRINT_PAGESIZE(2, 0, 0, "A4"); //1竖版 2横版
		LODOP.SET_PRINT_MODE("FULL_WIDTH_FOR_OVERFLOW", true); //宽度溢出缩放
		
		//双面打印 login页面存Cookie
		if (isTwoFacePrint == "true") {
			LODOP.SET_PRINT_MODE("PRINT_DUPLEX",2)
		}

		//创建表格打印 表头自动每页都有
		LODOP.ADD_PRINT_TABLE(70,10,"100%",600,document.getElementsByClassName("printTable")[0].innerHTML);
		// LODOP.ADD_PRINT_TABLE(70,10,"100%",600,table.innerHTML);
		
		//创建页码 每页都有
		LODOP.ADD_PRINT_TEXT("98%", "90%", 200, 22, "第#页/共&页");
		LODOP.SET_PRINT_STYLEA(0,"FontSize",10);
		//2代表页码类型 1代表其他类型 每页都显示必须函数
		//标题
		LODOP.SET_PRINT_STYLEA(0, "ItemType", 2);
		LODOP.ADD_PRINT_TEXT(10, 500, 300, 100, `${conData.title}`);
		LODOP.SET_PRINT_STYLEA(0,"FontSize",16);
		LODOP.SET_PRINT_STYLEA(0, "ItemType", 1);
		
		//科室
		LODOP.ADD_PRINT_TEXT(10, 10, 300, 100, `科室:${conData.OrgName}`);
		LODOP.SET_PRINT_STYLEA(0,"FontSize",16);
		LODOP.SET_PRINT_STYLEA(0, "ItemType", 1);
		// LODOP.ADD_PRINT_TEXT('97%', 10, '100%', 100, `病区护士长:${this.noteForm.HeadNurseName}  灭火:${this.noteForm.FireFight}  报告:${this.noteForm.Presentation}  疏散:${this.noteForm.Evacuate}`);
		LODOP.SET_PRINT_STYLEA(0,"FontSize",14);
		LODOP.SET_PRINT_STYLEA(0, "ItemType", 1);
		
		conData.titleArr.forEach(el => {
			let rightTitleText = ""
			let config = el.config
			let rightTitle = Object.keys(el.con)
			rightTitle.forEach(item => {
				rightTitleText += item + ": "+ el.con[item] + " "
			})
			LODOP.ADD_PRINT_TEXT(config.top, config.left, config.width, config.height, `${rightTitleText}`);
			LODOP.SET_PRINT_STYLEA(0,"FontSize",config.fontSize);
			LODOP.SET_PRINT_STYLEA(0, "ItemType", 1);
		});

		if(num){
			LODOP.PREVIEW();
		}else{
			LODOP.PRINT();
		}
        location.reload();
	};
	//遍历子元素直到最后一个子元素
	function xhTbodySpan(ele) {
		let con
		let eleChild = ele.children
		if (eleChild.length > 0) {
			return this.xhTbodySpan(eleChild[0])
		} else {
			con = ele.innerHTML
		}
		
		return con
	}