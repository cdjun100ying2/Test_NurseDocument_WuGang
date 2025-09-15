$(function () {
    //快捷键录入相关事件
    var KeybordCode = {
        enter: 13,
        up: 38,
        down: 40,
        left: 37,
        right: 39,
    };
    var tableInputFocus;
    $("#content").on("click", "input[type=text]", function () {
        $("#content input").removeClass('controlColor');
        $(this).addClass('controlColor')
        tableInputFocus = $(this);
    })
    window.onkeydown = function () {
        var keyCode = event.keyCode;
        var currentTd = $("#DTtemplate")
        if (currentTd.length > 0) {
            switch (keyCode) {
                case KeybordCode.enter:
                    tableInputFocus.trigger("click");
                    break;
                case KeybordCode.up://向上
                    var rowIndex = tableInputFocus.parent().parent().index();
                    var cellIndex = tableInputFocus.parent().index();
                    if (tableInputFocus.parent().find('select').length > 0) {
                        rowIndex = tableInputFocus.parent().parent().parent().index();
                        cellIndex = tableInputFocus.parent().parent().index();
                    }
                    if (rowIndex > 0) {
                        // var up = tableInputFocus.parents().parents().prev().find('td').eq(10).children();
                        var up = currentTd.find('tr').eq(rowIndex - 1).find('td').eq(cellIndex).children();
                        if (up.find('select').length > 0) {
                            up = up.children()
                        }
                        tableInputFocus.removeClass('controlColor')
                        up.addClass('controlColor')
                        up.trigger("focus");
                        tableInputFocus = up;
                        event.preventDefault();
                        event.stopPropagation();
                    }
                    break;
                case KeybordCode.down://向下
                    var rowIndex = tableInputFocus.parent().parent().index();
                    var cellIndex = tableInputFocus.parent().index();
                    if (tableInputFocus.parent().find('select').length > 0) {
                        rowIndex = tableInputFocus.parent().parent().parent().index();
                        cellIndex = tableInputFocus.parent().parent().index();
                    }
                    var down = tableInputFocus.parents().parents().next().find('td').eq(cellIndex).children();
                    if (down.find('select').length > 0) {
                        down = down.children()
                    }
                    tableInputFocus.removeClass('controlColor')
                    down.addClass('controlColor')
                    down.trigger("focus");
                    tableInputFocus = down;
                    event.preventDefault();
                    event.stopPropagation();
                    break;
                case KeybordCode.left:
                    var right = tableInputFocus.parent().prev().children();
                    if (tableInputFocus.parent().find('select').length > 0) {
                        right = tableInputFocus.parent().parent().prev().children();
                    }
                    if (right.find('select').length > 0) {
                        right = right.children()
                    }
                    var isDateInput = right.attr('title')
                    //屏蔽第一列复选框
                    if (!right.find('input[type=checkbox]').length) {
                        tableInputFocus.removeClass('controlColor')
                        right.addClass('controlColor')
                        right.trigger("focus");
                        //自动分数计算
                        var score = right.attr('title');
                        if (score == 'score') {
                            right.trigger("click");
                        }
                        tableInputFocus = right;
                        event.preventDefault();
                        event.stopPropagation();
                    }
                    break;
                case KeybordCode.right:
                    var isDateInput = tableInputFocus.attr('title')
                    //&& isDateInput != 'date'
                    //焦点到最后一列，防止失去焦点
                    if (tableInputFocus.parent().parent().find('td').length - 2 >= tableInputFocus.parent().index() ) {
                        var right = tableInputFocus.parent().next().children();
                        if (tableInputFocus.parent().find('select').length > 0) {
                            right = tableInputFocus.parent().parent().next().children();
                        }
                        if (right.find('select').length > 0) {
                            right = right.children()
                        }
                        tableInputFocus.removeClass('controlColor')
                        right.addClass('controlColor')
                        right.trigger("focus");
                        //自动分数计算
                        var score = right.attr('title');
                        if (score == 'score') {
                            right.trigger("click");
                        }
                        tableInputFocus = right;
                        event.preventDefault();
                        event.stopPropagation();
                    }
                    break;
            }
        }
    }

    window.addEventListener("click", function (event) {
        const target = $(event.target);
        if (target.parentsUntil(".table-editabal").last().is("tbody")) {
            return;
        } else {
            //unFocusTd(m.lastEditFrom.$element);
            //m.onblurFormAll();
            //m.updateRowData();
        }
    });
})