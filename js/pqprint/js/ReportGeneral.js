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
        { 'ReportType': '1', 'TemplateName': 'NurseRecordSheet', 'OrgCodes': ['0101', '0202'] },
        { 'ReportType': '1', 'TemplateName': 'NurseRecordSheetByXSE', 'OrgCodes': ['0101', '0202'] },
        { 'ReportType': '2', 'TemplateName': 'xxx', 'OrgCodes': ['0101', '0202'] }
    ];

    var params = getAllUrlParams(),
        reporttype = params["report"],    //打印类型（report【1：护理记录单（通用）；2：新生儿护理记录单；】）
        orgId = params["orgid"]    //科室编码
    var reportid = "NurseRecordSheet";

    $.each(OrgAndTemplateArray, function (i, item) {
        if ($.inArray(orgId, item.OrgCodes) != -1 && item.ReportType == reporttype) {
            reportid = item.TemplateName;
            params.tableName = "dbo." + item.TemplateName;
        }
    });

    var url = {
            reportid: reportid,
            report: urlAddRandomNo("../../../../js/pqprint/grf/NurseRecordSheet.grf")
        };

    url.data =  {
        "PatientDetailInfo": {
            "OrgCode": "301036", "OrgName": "新生儿科病区", "PatientCode": "2100215339",
            "PatientName": "卿龙", "BedNo": "15", "ExecuteDate": "2012-12-12", "LableCode": "10天"
        }, "NurseRecordsSheet": [
            {
                "Context": "氯化钠",
                "Dose": "250",
                "DoseUnit": "g"
            }]
    }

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
