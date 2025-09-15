$(function () {
    //产程一
    $(document).on('blur','#fadongDate',function () {
        var fdDate = splitDate($(this).val())
        var qkDate = splitDate($("#quankaiDate").val())
        
        if (fdDate != "" && qkDate != "") {
            // var re=getHoursDiff(fdDate,qkDate);
            // var h=parseInt(re);
            // var m=parseInt((re-h)*60);
            $("#one").val(getHoursDiff(fdDate,qkDate))
            // console.log("时间相隔"+h+"小时"+m+"分钟");
        }
        Allcc()
    })

    //产程2 产程1
    $(document).on('blur','#quankaiDate',function () {
        //产程1
        var fdDate = splitDate($("#fadongDate").val())
        var qkDate = splitDate($(this).val())
        if (fdDate != "" && qkDate != "") {
            // var re=getHoursDiff(fdDate,qkDate);
            // var h=parseInt(re);
            // var m=parseInt((re-h)*60);
            $("#one").val(getHoursDiff(fdDate,qkDate))
            // console.log("时间相隔"+h+"小时"+m+"分钟");
        }
        
        //产程2
        var ccOne = splitDate($(this).val())
        var ccTwo = splitDate($("#mianchuDate").val())

        if (ccOne != "" && ccTwo != "") {
            // var re=getHoursDiff(ccOne,ccTwo);
            // var h=parseInt(re);
            // var m=parseInt((re-h)*60);
            $("#two").val(getHoursDiff(ccOne, ccTwo))
            // console.log("时间相隔"+h+"小时"+m+"分钟");
        }
        Allcc()
    })

    //产程2 产程3
    $(document).on('blur','#mianchuDate',function () {
        //产程2
        var fdDate = splitDate($("#quankaiDate").val())
        var qkDate = splitDate($(this).val())
        if (fdDate != "" && qkDate != "") {
            // var re=getHoursDiff(fdDate,qkDate);
            // var h=parseInt(re);
            // var m=parseInt((re-h)*60);
            $("#two").val(getHoursDiff(fdDate,qkDate))
            // console.log("时间相隔"+h+"小时"+m+"分钟");
        }
        
        //产程3
        var ccOne = splitDate($(this).val())
        var ccTwo = splitDate($("#taipanDate").val())

        if (ccOne != "" && ccTwo != "") {
            // var re=getHoursDiff(ccOne,ccTwo);
            // var h=parseInt(re);
            // var m=parseInt((re-h)*60);
            $("#three").val(getHoursDiff(ccOne, ccTwo))
            // console.log("时间相隔"+h+"小时"+m+"分钟");
        }
        Allcc()
    })
    //产程3
    $(document).on('blur','#taipanDate',function () {
        var fdDate = splitDate($("#mianchuDate").val())
        var qkDate = splitDate($(this).val())
        
        if (fdDate != "" && qkDate != "") {
            // var re=getHoursDiff(fdDate,qkDate);
            // var h=parseInt(re);
            // var m=parseInt((re-h)*60);
            $("#three").val(getHoursDiff(fdDate,qkDate))
            // console.log("时间相隔"+h+"小时"+m+"分钟");
        }
        Allcc()
    })

    //计算2时间相差多少
    function getHoursDiff(dt1,dt2) {
        // if(typeof(dt1)=="string") {
        //     dt1=new Date(dt1.replace(/-/,'/'));
        //     dt2=new Date(dt2.replace(/-/,'/'));
        // }
        // var res=dt2-dt1;
        // if(isNaN(res))
        //     throw Error("invalid dates arguments");
        // return res/(1000*60*60);

        var date1= new Date(dt1);  //开始时间
        var date2 =new Date(dt2);  ;    //结束时间
        var date3 = date2.getTime() - new Date(date1).getTime();   //时间差的毫秒数      
 
        //------------------------------
        var subMinutes  =Math.floor( date3/(60*1000) ) //获取总共的分钟差
  
 
        //计算出相差天数
        var days=Math.floor(date3/(24*3600*1000))
 
        //计算出小时数
 
        var leave1=date3%(24*3600*1000)    //计算天数后剩余的毫秒数
        var hours=Math.floor(leave1/(3600*1000))
        //计算相差分钟数
        var leave2=leave1%(3600*1000)        //计算小时数后剩余的毫秒数
        var minutes=Math.floor(leave2/(60*1000))
        //计算相差秒数
        var leave3=leave2%(60*1000)      //计算分钟数后剩余的毫秒数
        var seconds=Math.round(leave3/1000)
        //alert(" 相差 "+days+"天 "+hours+"小时 "+minutes+" 分钟"+seconds+" 秒")
        return days*24+hours+"时"+minutes+"分";
    }
    
    //总产程
    function Allcc() {
        var o = spl($("#one").val())
        var t = spl($("#two").val())
        var th = spl($("#three").val())

        console.log("qqqqqqqqqqqqq", $("#one").val(), $("#two").val(), $("#three").val());
        console.log("uuuuuuuuu", $("#one").val().length, $("#two").val(), $("#three").val());
        var h = parseInt(o[0]) + parseInt(t[0]) + parseInt(th[0])
        var s = parseInt(o[1]) + parseInt(t[1]) + parseInt(th[1])
        if ($("#one").val().length != 0 && $("#two").val().length != 0)
            $("#All").val(parseInt(h) + parseInt(s / 60) + '时' + parseInt(s % 60) + '分');
    }
    //返回日期 数组
    function spl(p) {
        var arr = []
        if (p != "") {
            var h = p.split("时")[0]
            var s = p.split("时")[1].split("分")[0]
            arr = [h,s]
        }else{
            arr = [0,0]
        }
       
        return arr
    }

    //格式化时间
    function splitDate(data) {
        var con
        if (data == "") {
            con = ""
        }else{
            con = data.split("T")[0] +' '+data.split("T")[1]
        }
        return con
    }
    
})