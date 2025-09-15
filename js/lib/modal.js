/**
 * 模态框插件
 * options{
 *      type,模态框大小（large,small,normal）,默认normal
 *      session,应用场景（text:纯文本/frame:外链其他页面）
 *      frameUrl,外链页面地址（session:frame时必填）
 *      title,标题
 *      content,内容
 *      toggleModal,是否默认点击确认按钮,关闭模态框
 * }
 * 模态框的回调函数，形参obj附带了事件类型（show显示，hide隐藏，cancel取消，comfirm确认）
 * 以及事件类型为show和hide时，data对象传递了该方法的原型链
 */
//示例
// var modalOpt = {
//     type: 'normal',
//     session: 'text',
//     title: '修改密码',
//     content: '',
//     toggleModal: false
// };
// $modal.init(modalOpt,function(obj){
//     if(obj.type === 'comfirm'){
//         
//     }
// });
// });

(function(w){
    var modal = {};

    modal = {
        init: function(options,callback){
            this.options = {};
            this.options.type = 'normal';
            this.options.session = 'text';
            this.options.frameConfig = {};
            this.options.title = '标题';
            this.options.content = '';
            this.options.toggleModal = true;
            this.options.hideBtn = false;
            if(callback && typeof callback === 'function'){
                this.callback = callback;
            }
            for(i in options){
                this.options[i] = options[i];
            }

            var tag = document.body;
            var modal_wrapper_type,modal_type;
            if(this.options.type == 'normal'){
                modal_wrapper_type = '';
                modal_type = '';
            }else if(this.options.type == 'large'){
                modal_wrapper_type = 'bs-example-modal-lg';
                modal_type = 'modal-lg';
            }else if(this.options.type == 'small'){
                modal_wrapper_type = 'bs-example-modal-sm';
                modal_type = 'modal-sm';
            }
            var modalWrapper = $('.my-modal');
            var html = '';
            if(modalWrapper.length === 0){
                html =  '<div class="modal-dialog '+modal_type+'" role="document">';
                html += '<div class="modal-content">';
                html += '<div class="modal-header">';
                html += '<button type="button" class="close" data-dismiss="modal" aria-label="Close"><span aria-hidden="true">&times;</span></button>';
                html += '<h4 class="modal-title" id="myModalLabel">'+this.options.title+'</h4>';
                html += '</div>';
                html += '<div class="modal-body" id="modalBody">';
                html += '<iframe src="" frameborder="0" width="100%" height="auto" id="pagesWrapper" name="pagesWrapper"></iframe>';
                html += '</div>';
                html += '<div class="modal-footer">';
                html += '<button type="button" class="btn btn-default" id="modalCancel">取消</button>';
                html += '<button type="button" class="btn btn-primary" id="modalComfirm">确定</button>';
                html += '</div>';
                html += '</div>';
                html += '</div>';
                this.wrapper = document.createElement('div');
                this.wrapper.classList = 'modal fade my-modal '+modal_wrapper_type;
                this.wrapper.setAttribute('tabindex','-1');
                this.wrapper.setAttribute('role','dialog');
                this.wrapper.setAttribute('aria-labelledby','myModalLabel');
                tag.appendChild(this.wrapper);
                this.wrapper.innerHTML = html;
                this.modalCancel();
                this.modalComfirm();
            }else{
                $(this.wrapper).find('.modal-dialog').removeClass('modal-lg');
                $(this.wrapper).find('.modal-dialog').removeClass('modal-sm');
                $(this.wrapper).find('.modal-dialog').addClass(modal_type);
                $('#myModalLabel').html(this.options.title);
            }
            //是否隐藏底部按钮
            $('.modal-footer').addClass(this.options.hideBtn?'hide':'');
            this.loadBody();
        },
        loadBody: function(){
            var bodyTag = $('#modalBody');
            switch (this.options.session){
                case 'text':
                    bodyTag.html(this.options.content);
                break;
                case 'frame':
                    bodyTag.html('<iframe src="" frameborder="0" width="100%" height="'+ this.options.frameConfig.height +'px" id="pagesWrapper" name="pagesWrapper"></iframe>');
                    var data = {};
                    for(var i in this.options.frameConfig.data){
                        data[i] = this.options.frameConfig.data[i];
                    }
                    $main.OpenFrm({
                        el: '#pagesWrapper',
                        frmFame:this.options.frameConfig.name,
                        url:this.options.frameConfig.url,
                        data:data
                    });
                break;
            }
            this.statusListen();
            this.toggle();
        },
        toggle: function(){
             var $wrapper = $(this.wrapper);
             $wrapper.modal('toggle');
        },
        statusListen: function(){
            var self = this;
            $(this.wrapper).on('shown.bs.modal', function (e) {
                // do something...
                self.callback({
                    type: 'show',
                    data: e
                });
            })
            $(this.wrapper).on('hidden.bs.modal', function (e) {
                // do something...
                self.callback({
                    type: 'hide',
                    data: e
                });
            })
        },
        modalCancel:function(){
            var tag = $('#modalCancel');
            var _this = this;
            tag.on('click',function(){
                $(_this.wrapper).modal('toggle');
                _this.callback({
                    type: 'cancel',
                    data: {}
                });
            });
        },
        modalComfirm:function(){
            var tag = $('#modalComfirm');
            var _this = this;
            tag.on('click',function(){
                if(_this.options.toggleModal){
                    $(_this.wrapper).modal('toggle');
                }
                _this.callback({
                    type: 'comfirm',
                    data: {
                        ele: _this.wrapper
                    }
                });
            });
        },
		hide:function(){
			var $wrapper = $(this.wrapper);
			$wrapper.modal('hide');
		}
    };

    w.$modal = modal;
})(window)