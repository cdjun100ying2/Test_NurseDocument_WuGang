/**
 * @author LiuJianfeng
 * @description 用于所有table开始日期，例如默认选中前7天到今天的数据
 * @param daydiff 表示和今天相差的天数，昨天就是-1，明天就是1，以此类推
 * @returns {string}
 */

function formatDate(daydiff=0){
    date = new Date();
    if(daydiff !== 0)date.setDate(date.getDate()+daydiff);
    var Year = date.getFullYear();
    var month = date.getMonth()+1;
    var day = date.getDate();
    return Year+'-'+month+'-'+day;
}

/**
 * @author LiuJianfeng
 * @description 用于护理部管理页面的几个表格
 * @param columns 定义表格的字段
 * @param data 返回的数据
 * @returns {{striped: boolean, cache: boolean, pagination: boolean, pageNumber: number, onDblClickRow: onDblClickRow, data: Array, queryParams: (function(): ({OrgCode, PageSize, NurseLevel, AppKey, Sign, PageIndex, EndDate, TimeStamp, BeginDate}|{OrgCode, PageSize, AppKey, Sign, PageIndex, EndDate, TimeStamp, BeginDate})), columns: *[], pageSize: number, onLoadSuccess: onLoadSuccess, onClickRow: onClickRow, onlyInfoPagination: boolean, sidePagination: string, clickToSelect: boolean}}
 */
function getTableOptions(columns, data=[]){
    return {
        columns: columns,
        data:data,
        onlyInfoPagination:false,
        striped: true, //是否显示行间隔色
        cache: false, //是否使用缓存，默认为true，所以一般情况下需要设置一下这个属性（*）
        pagination: true, //是否显示分页（*）
        sidePagination: "server", //分页方式：client客户端分页，server服务端分页（*）
        pageNumber: 1, //初始化加载第一页，默认第一页
        pageSize: 10, //每页的记录行数（*）
        clickToSelect: true, //是否启用点击选中行
        queryParams: function(){
            updatePost();
            return post;
        },
        // 点击一行事件
        onClickRow: function(row, element, field) {
            console.log(row)
        },
        onDblClickRow: function(row, element, field) {
            console.log(row)
        },
        onLoadSuccess: function(aa, bb, cc) {
            console.log(aa)
        }
    };
}