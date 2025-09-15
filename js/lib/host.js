(function (w) {
    var m = {},
        protocol = 'http://';
    m.DATA_HOST = 1;
    m.LOGIN_HOST = 2;
    m.DOC_HOST = 3;
    m.Dic_HOST = 2;
    m.HosTitel = "四川现代医院";
    m.UserDefinedPrintDataUrl = "http://localhost:50077";
    m.Bestlay_InHospatilDaySource = 1;  //入院天数显示数据的来源 1：接口； 2：本地计算
    /**
     * PatientAgeForProject
     * 需要根据病人年龄自动勾选相应项目的集合对象
     * FormTemplateCode ： 表单Code
     * FormTemplateName ： 表单名称
     * RuleList ： 规则集合
     *  TitleValue ：表单字段名称
     *  Rule ： 运算规则
     * */
    m.PatientAgeForProject = [
        {
            "FormTemplateCode": "Dy_shddzcet",
            "FormTemplateName": "跌倒评估单（儿童）",
            "RuleList": [
                {
                    "TitleValue": "dy11",
                    "Rule": "blue_trim <= 3 || blue_trim >= 156"
                },
                {
                    "TitleValue": "dydy70",
                    "Rule": "(3 < blue_trim && blue_trim <= 12) || (84 <= blue_trim && blue_trim < 156)"
                },
                {
                    "TitleValue": "dydy80",
                    "Rule": "blue_trim > 36 || blue_trim < 84"
                },
                {
                    "TitleValue": "dydy90",
                    "Rule": "blue_trim > 12 || blue_trim <= 36"
                },
            ]
        },
        {
            "FormTemplateCode": "Dy_shxsepffxpgb2",
            "FormTemplateName": "新生儿皮肤风险评估表",
            "RuleList": [
                {
                    "TitleValue": "tl38",
                    "Rule": "blue_trim > 38"
                },
                {
                    "TitleValue": "tl33",
                    "Rule": "33 < blue_trim && blue_trim <= 38"
                },
                {
                    "TitleValue": "tl28",
                    "Rule": "blue_trim >= 28 || blue_trim <= 33"
                },
                {
                    "TitleValue": "tlx28",
                    "Rule": "blue_trim < 28"
                },
            ]
        },
        {
            "FormTemplateCode": "ddzcpgdxse",
            "FormTemplateName": "跌倒坠床评估单（新生儿）",
            "RuleList": [
                {
                    "TitleValue": "Age1",
                    "Rule": "blue_trim <= 36"
                },
            ]
        },
        {
            "FormTemplateCode": "ettswxyspgd",
            "FormTemplateName": "烫伤危险评估单（儿童）",
            "RuleList": [
                {
                    "TitleValue": "nianlxiao",
                    "Rule": "blue_trim <= 3"
                },
            ]
        },
        {
            "FormTemplateCode": "ScaldRiskFactorAssessmentForm",
            "FormTemplateName": "烫伤危险因素评估单（新生儿）",
            "RuleList": [
                {
                    "TitleValue": "agesan",
                    "Rule": "blue_trim <= 3"
                },
            ]
        },
        {
            "FormTemplateCode": "wxwxyspgxse",
            "FormTemplateName": "误吸/室息危险因素评估(儿童)",
            "RuleList": [
                {
                    "TitleValue": "syue",
                    "Rule": "blue_trim <= 3"
                },
                {
                    "TitleValue": "sdy",
                    "Rule": "3 < blue_trim && blue_trim <= 12"
                },
                {
                    "TitleValue": "dayuyisui",
                    "Rule": "blue_trim > 12"
                },
            ]
        },
        {
            "FormTemplateCode": "Drawstranger",
            "FormTemplateName": "误吸危险因素评估单（新生儿）",
            "RuleList": [
                {
                    "TitleValue": "nianlinxiaosan",
                    "Rule": "blue_trim <= 3"
                },
                {
                    "TitleValue": "nianlinyisui",
                    "Rule": "3 < blue_trim && blue_trim <= 12"
                },
            ]
        },
        {
            "FormTemplateCode": "Dy_JYYingYangFengXianshaixuan",
            "FormTemplateName": "营养风险筛选查表（NRS-2002）",
            "RuleList": [
                {
                    "TitleValue": "Nianling",
                    "Rule": "blue_trim >= 840"
                },
            ]
        },
        {
            "FormTemplateCode": "Dy_JYJMXSSSZFXPGB",
            "FormTemplateName": "静脉血栓栓塞症风险评估表（Caprini评估量表2005版）",
            "RuleList": [
                {
                    "TitleValue": "NianLing",
                    "Rule": "blue_trim >= 492 && blue_trim <= 720"
                },
                {
                    "TitleValue": "ANianLing",
                    "Rule": "blue_trim >= 732 && blue_trim <= 888"
                },
                {
                    "TitleValue": "NianLing",
                    "Rule": "blue_trim >= 900"
                },
            ]
        },
    ];
    m.SortType = 1;//1升序；2降序`
    // #region 开发环境配置地址
    // 综合管理平台
    // m.config = {
    //     BLUE_APP_KEY: '',
    //     BLUE_API_URL: protocol + '139.155.137.47:8091', //API接口地址
    //     BLUE_IMGHOST_URL: protocol + '192.168.14.65:5000/auth/fileDocument/', //图片地址
    // };

    // // 数据中心接口访问配置
    // m.configDataCenter = {
    //     BLUE_API_URL: protocol + '139.155.137.47:8090', //API接口地址--139.9.249.232:8090
    //     BLUE_IMGHOST_URL: protocol + '192.168.14.65:5000/auth/fileDocument/', //图片地址
    //     BLUE_InHospatilDate: 3, //入院3天显示‘新’
    // }

    // // 护理文书接口访问配置
    // m.configNurseDocment = {
    //     BLUE_API_URL: protocol + 'localhost:50077', //API接口地址 139.9.249.232:    139.9.249.232:8094	localhost:61209
    //     // BLUE_API_URL: protocol + '139.155.137.47:8092', //API接口地址
    //     BLUE_IMGHOST_URL: protocol + '192.168.14.65:5000/auth/fileDocument/', //图片地址
    // }

    // // 没找到地方用
    // m.configNDocmentMs = {
    //     BLUE_API_URL: protocol + '192.168.0.115:8000', //API接口地址
    //     BLUE_IMGHOST_URL: protocol + '192.168.0.115:8000/auth/fileDocument/', //图片地址

    //     BLUE_SERVER_TEL: '028-8888888', //客服电话
    //     BLUE_SERVER_NAME: '成都贝斯莱科技有限公司' //项目名称
    // }
    // m.hosts = ['', m.configDataCenter, m.config, m.configNurseDocment, m.configNDocmentMs];
    // #endregion


    // #region 四川现代医院环境配置地址
    m.config = {
        BLUE_APP_KEY: '',
        BLUE_API_URL: protocol + '172.168.100.102:8091', //API接口地址
        BLUE_IMGHOST_URL: protocol + '192.168.14.65:5000/auth/fileDocument/', //图片地址
    };

    // 数据中心接口访问配置
    m.configDataCenter = {
        BLUE_API_URL: protocol + '172.168.100.102:8090', //API接口地址--139.9.249.232:8090
        BLUE_IMGHOST_URL: protocol + '192.168.14.65:5000/auth/fileDocument/', //图片地址
        BLUE_InHospatilDate: 3, //入院3天显示‘新’
    }

    // 护理文书接口访问配置
    m.configNurseDocment = {
        BLUE_API_URL: protocol + '172.168.100.102:8092', //API接口地址 139.9.249.232:    139.9.249.232:8094	localhost:61209
        BLUE_IMGHOST_URL: protocol + '192.168.14.65:5000/auth/fileDocument/', //图片地址
    }

    // 没找到地方用
    m.configNDocmentMs = {
        BLUE_API_URL: protocol + '192.168.0.115:8000', //API接口地址
        BLUE_IMGHOST_URL: protocol + '192.168.0.115:8000/auth/fileDocument/', //图片地址

        BLUE_SERVER_TEL: '028-8888888', //客服电话
        BLUE_SERVER_NAME: '成都贝斯莱科技有限公司' //项目名称
    }
    m.hosts = ['', m.configDataCenter, m.config, m.configNurseDocment, m.configNDocmentMs];
    // #endregion

    /*
     * ajax
     */
    m.request = function (options) {

        $loading.init();
        //请求方式
        var type = options.type || 'get';
        //提交数据
        var data = options.type === 'get' ? {} : options.data;
        //请求地址
        var url = options.url;
        //请求成功回调
        var callback = null;
        //请求token
        var token;
        //host
        var host = options.host || 1;

        if ($main.getLocalData()) {
            token = $main.getLocalData().Token;
        } else {
            token = '';
        }

        if (options.callback && typeof options.callback === 'function') {
            callback = options.callback;
        }

        if (!url) {
            $loading.hide();
            throw new Error('请求地址不能为空');
        }

        var success = function (ret) {
            $loading.hide();
            if (ret.Status === 1) {
                callback(ret);
            } else {
                $('#failMsg') && $('#failMsg').html(ret.Message);
                $alert.show({
                    type: "error",
                    text: ret.Message,
                    positions: "center",
                    duration: 2000
                });
            }
        };

        var fail = function (err) {
            $loading.hide();
            if (err && err.status == 401) {
                Delcookie('UserInfo');
                Delcookie('sysList');
                Delcookie('orgList');
            }
        };
        //Date.prototype.toJSON = function () { return this.toLocaleString(); }
        Date.prototype.toJSON = function () { return dateFormatConvert(this, 'yyyy-MM-dd hh:mm:ss').replace(' ', 'T') + '.000Z' }
        //console.log("ttttt", options.data)
        //        console.log("sssss", JSON.stringify(data))
        $.ajax({
            type: type,
            url: m.hosts[host].BLUE_API_URL + url,
            mode: 'cors',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json; charset=utf-8',
                token: token
            },
            data: JSON.stringify(data),
            dataType: "json",
            success: success,
            error: fail
        });
    }
    function Delcookie(name) {
        //设置名称为name,值为value的Cookie
        var expdate = new Date(); //初始化时间
        expdate.setTime(expdate.getTime() - 10000); //时间单位毫秒
        document.cookie = name + "=v" + ";expires=" + expdate.toGMTString() + ";path=/";
    }

    function dateFormatConvert(date, fmt) {
        if (null == date || undefined == date) return '';
        var o = {
            "M+": date.getMonth() + 1, //月份
            "d+": date.getDate(), //日
            "h+": date.getHours(), //小时
            "m+": date.getMinutes(), //分
            "s+": date.getSeconds(), //秒
            "S": date.getMilliseconds() //毫秒
        };
        if (/(y+)/.test(fmt)) fmt = fmt.replace(RegExp.$1, (date.getFullYear() + "").substr(4 - RegExp.$1.length));
        for (var k in o)
            if (new RegExp("(" + k + ")").test(fmt)) fmt = fmt.replace(RegExp.$1, (RegExp.$1.length == 1) ? (o[k]) : (("00" + o[k]).substr(("" + o[k]).length)));
        return fmt;
    }
    w.$ajax = m;
})(window);