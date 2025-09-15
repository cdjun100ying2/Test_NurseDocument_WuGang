function StrUtil(str, containerStyle) {
    this.div = document.createElement('div');
    this.str = str.replace(/([\x21-\x2f\x3a-\x40\x5b-\x60\x7B-\x7F\u3002\uff1b\uff0c\uff1a\u201c\u201d\uff08\uff09\u3001\uff1f\u300a\u300b]+)/g, this.emptySpan + '$1' + this.emptySpan);
    this.containerStyle = Object.assign({
        transform: 'translateY(-200000000px)',
        wordBreak: 'break-all',
        wordWrap: 'break-word',
        whiteSpace: 'normal',
        visibility: 'hidden'
    }, containerStyle);
    this.setContainerStyle();
    this.div.innerHTML = this.str;
    document.body.appendChild(this.div);
    this.lineHeight = parseFloat(this.div.style.lineHeight.replace('px', ''));
    this.splitRows();
}

StrUtil.prototype = {
    emptySpan: '<span style="display:inline-block;width:1px;"></span>',
    destroy: function() {
        this.div.remove();
        delete this.str;
        delete this.containerStyle;
        delete this.rows;
        delete this.div;
        delete this.lineHeight;
    },
    isEmptySpan: function(index) {
        return this.str.substring(index, index + this.emptySpan.length) === this.emptySpan;
    },
    splitRows: function() {
        this.rows = [];
        var div = document.createElement('div');
        document.body.appendChild(div);
        this.setContainerStyle(div);
        var rowItem = [];
        for (var index = 0; index < this.str.length; index++) {
            var item = this.str[index];
            var popLength = 1;
            if (item === '<' && this.isEmptySpan(index)) {
                item = this.emptySpan;
                popLength = this.emptySpan.length;
                index += popLength - 1;
            }
            rowItem.push(item);
            div.innerHTML = rowItem.join('');
            if (div.scrollHeight > this.lineHeight) {
                rowItem.splice(rowItem.length - popLength);
                this.rows.push(rowItem.join(''));
                rowItem = [];
                index -= popLength;
                div.innerHTML = "";
            }
            if (index === this.str.length - 1) {
                this.rows.push(rowItem.join(''));
            }
        }
        div.remove();
    },
    setContainerStyle: function(dom) {
        for (var key in this.containerStyle) {
            this.setStyle(key, this.containerStyle[key], dom)
        }
    },
    setStyle: function(key, value, dom) {
        dom = dom || this.div;
        dom.style[key] = value;
        return this;
    },
    getPxHeight: function() {
        return this.div.scrollHeight;
    },
    getRows: function() {
        return this.getPxHeight() / this.lineHeight;
    },
    subStrByRows: function(start, end) {
        var allRows = end - start;
        this.setStyle('height', allRows * this.lineHeight + 'px')
            .setStyle('overflow', 'hidden');
        
        this.div.scrollTop = this.lineHeight * start;

    },
    devideByRows: function(rowCount = 100) {
        if(this.rows.length <= rowCount){
            return [this.rows.join('')];
        }
        let chunks = [];
        for(var i = 0; i < this.rows.length; i = i+rowCount){
            chunks.push(this.rows.slice(i,i+rowCount).join(''));
        }
        return chunks
    }
}