$(function () {
    var i = 0
    var titleArr = []
    var countAllArr = []
    var indexTr
    $(document).on('click','input',function(){
        var title = $(this).attr('title')
        var td = $(this).closest('tr').children()
        var index = $(this).closest('td').index()
        indexTr = $(this).closest('tr').index()
        var fractionIndex = 2
        var count = 0
        td.each(function(){
            if ( $(this).index() < index-1) {
                if ($(this).children().attr('title') && $(this).children().attr('title').indexOf('fraction') != -1) {
                    fractionIndex = $(this).index()
                }
            }
            if ($(this).children().attr('title') && $(this).children().attr('title').indexOf('count') != -1) {
                if ($(this).children().attr('title').indexOf('countAll') == -1) {
                    titleArr.push($(this).children().attr('title'))
                }else{
                    countAllArr.push($(this).children().attr('title'))
                }
            }
        })

        if (title != undefined && title.indexOf('fraction') != -1) {
            td.each(function(){
                if ($(this).index() > fractionIndex && $(this).index() < index) {
                    if ($(this).children().val() != '') {
                        count = parseInt(count) + parseInt($(this).children().val()) 
                    }
                }
            })
            $(this).val(count)
        }

        if (title != undefined && title.indexOf('count') != -1){
            td.each(function(){
                if ( $(this).index() < index-1) {
                    if ($(this).children().attr('title') && $(this).children().attr('title').indexOf('count') != -1) {
                        fractionIndex = $(this).index()
                    }
                }
            })
            let arr = []
            var countfun = $(this).attr('countfun')
            
            td.each(function(){
                if ($(this).index() > fractionIndex && $(this).index() < index) {
                    if ($(this).children().children().val() != undefined) {
                        if ($(this).children().children().val() != '') {
                            arr.push($(this).children().children().val())
                        } else {
                            arr.push(0)
                        }
                    }
                    else {
                        arr.push(0);
                    }
                }
            })
            
            switch (countfun) {
                case 'shml':
                    $(this).val(shml(arr))
                    break;
                case 'fuse':
                    $(this).val(fuse(arr))
                    break;
                case 'hhjj':
                    $(this).val(hhjj(arr))
                    break;
            
                default:
                    break;
            }
        }

        if (title != undefined && title.indexOf('countAll') != -1) {
            var countfun = $(this).attr('countfun')
            switch (countfun) {
                case 'jjysTotal':
                    $(this).val(jjysTotal([0,1,2]))
                    break;
                case 'xjysTotal':
                    $(this).val(jjysTotal([3,4,5,6]))
                    break;
                case 'countTotal':
                    $(this).val(countTotal([0,1]))
                    break;
                default:
                    break;
            }
        }
    })

    function shml(arr) {
        var count = 0
        $.each(arr,function (i,v) {
            count = parseInt(count) + parseInt(v)
        })
        return [20-count]*2
    }

    function fuse(arr) {
        var count = 0
        $.each(arr,function (i,v) {
            count = parseInt(count) + parseInt(v)
        })
        return count*2
    }

    function hhjj(arr) {
        var count = 0
        count = [parseInt(8) + ((parseInt(arr[0]) + parseInt(arr[1]) )-(parseInt(arr[2]) + parseInt(arr[3]) ))]
        return count*2
    }

    function jjysTotal(arr) {
        var count = 0
        $.each(arr,function(i,v){
            if ($("#DTtemplate tr").eq(indexTr).children().find('input[title='+titleArr[v]+']').val() == '') {
                count = parseInt(count) + parseInt(0)
            }else{
                count = parseInt(count) + parseInt($("#DTtemplate tr").eq(indexTr).children().find('input[title='+titleArr[v]+']').val())
            }
        })
        return count
    }

    function countTotal(arr) {
        var count = 128
        $.each(arr,function(i,v){
            if ($("#DTtemplate tr").eq(indexTr).children().find('input[title='+countAllArr[v]+']').val() == '') {
                count = parseInt(count) + parseInt(0);
            } else {
                if (i == 0) {
                    count = parseInt(count) + parseInt($("#DTtemplate tr").eq(indexTr).children().find('input[title=' + countAllArr[v] + ']').val())
                }
                else {
                    count = parseInt(count) - parseInt($("#DTtemplate tr").eq(indexTr).children().find('input[title=' + countAllArr[v] + ']').val())
                }
            }
        })
        return count
    }
})