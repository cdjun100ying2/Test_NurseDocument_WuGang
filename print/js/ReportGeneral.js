function getAllUrlParams() {
    var arr = window.location.search.substr(1).split('#')[0].split("&"),
        Params = {},
        i;

    for (i = 0; i < arr.length; i++) {
        Params[arr[i].split("=")[0]] = arr[i].split("=")[1];
    }

    return Params;
}

function extractUrls() {

    //{ 'ReportType': '1：护理记录单；2：自定义表单', 'TemplateName': '打印模板名称（如果ReportTyep等于2，TemplateName 的值必须与系统中自定义表单的名称一致）', 'OrgCodes': ['科室代码1', '科室代码2'] },
    var OrgAndTemplateArray = [
        { 'ReportType': '1', 'TemplateName': 'NurseRecordSheet通用', 'OrgCodes': ['2423','0105','2465','2553','0175','2424','2556','2557','2328','2554','2555','2323','2324','2326','2327','119','1244','1245','120','901','2223',
'2483','2548','2549','2484','2550','2551','2343','2362','661','2203','2403','2383','2543','2544','2545','2546','118','1381','821','115','541','542','543','157'] },
		{ 'ReportType': '1', 'TemplateName': 'NurseRecordSheet重症', 'OrgCodes': ['156'] },
		{ 'ReportType': '1', 'TemplateName': 'NurseRecordSheet新生儿', 'OrgCodes': ['761'] },
		{ 'ReportType': '1', 'TemplateName': 'NurseRecordSheet神经外科', 'OrgCodes': ['2344'] },
		{ 'ReportType': '1', 'TemplateName': 'NurseRecordSheet妇科', 'OrgCodes': ['2463','2559','2561']},
		{ 'ReportType': '1', 'TemplateName': 'NurseRecordSheet产科', 'OrgCodes': ['2464','2558','2560']},
		{ 'ReportType': '1', 'TemplateName': 'NurseRecordSheet心内二泌尿外科', 'OrgCodes': ['0279','0130']},
		
    ];

    var params = getAllUrlParams(),
        reporttype = params["report"],    //打印类型（report【1：护理记录单（通用）；2：新生儿护理记录单；】）
        orgId = params["orgid"]    //科室编码
    var reportid = "NurseRecordSheet通用";

    $.each(OrgAndTemplateArray, function (i, item) {
        if ($.inArray(orgId, item.OrgCodes) != -1 && item.ReportType == reporttype) {
            reportid = item.TemplateName;
            params.tableName = item.TemplateName;
        }
    });

    var url = {
            reportid: reportid,
            report: urlAddRandomNo("/print/grf/" + reportid + ".grf")
        };

    url.data = "/print/data/DataCenter.ashx?";

    for (var key in params) {
        url.data += key + "=" + params[key] + "&";
    }

    url.data = url.data.slice(0, -1);

    return url;
}

function prepareViewArgs() {
    var args = extractUrls();

    return args;
}

function prepareDesignArgs() {
    var args = extractUrls();

    args.exparams = "<param name=OnSaveReport value=OnSaveReport>";
    args.saveurl = "../DesignReportSave.ashx?report=" + args.reportid;

    if (!args.data) {
        args.onreportload = function (Report) {
            var QuerySQL = Report.DetailGrid ? Report.DetailGrid.Recordset.QuerySQL : Report.QuerySQL;

            if (QuerySQL) {
                ReportDesigner.OnRequestData = function (Report) {
                    SyncReportLoadData(Report, encodeURI("../../data/DataCenter.ashx?QuerySQL=" + QuerySQL));
                }
            }
        };
    }

    return args;
}
