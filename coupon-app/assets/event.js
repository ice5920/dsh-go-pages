function showDetails(element) {
    var details = element.getAttribute('data-details');
    var openMethods = JSON.parse(element.getAttribute('data-open-methods'));

    // Safely get image src
    var imgElementSource = element.querySelector('.img-wrap img');
    var imgSrc = imgElementSource ? imgElementSource.src : '';

    // Safely get title
    var titleElementSource = element.querySelector('.small-title') || element.querySelector('.no-logo');
    var title = titleElementSource ? titleElementSource.textContent : '';

    // 创建遮罩层
    var overlay = document.createElement('div');
    overlay.className = 'overlay';
    overlay.onclick = function () {
        document.body.removeChild(overlay); // 点击遮罩层关闭弹框
    };

    // 创建弹框
    var modal = document.createElement('div');
    modal.className = 'modal';
    modal.onclick = function (event) {
        event.stopPropagation(); // 阻止事件冒泡，防止点击弹框时弹框被关闭
    };

    // Banner Image (Full Width)
    if (imgSrc) {
        var imgElement = document.createElement('img');
        imgElement.src = imgSrc;
        imgElement.className = 'modal-banner';
        modal.appendChild(imgElement);
    }

    // Content Container (With Padding)
    var modalBody = document.createElement('div');
    modalBody.className = 'modal-body';
    modal.appendChild(modalBody);

    var titleElement = document.createElement('h3');
    titleElement.textContent = title;
    modalBody.appendChild(titleElement);

    // 显示活动详情
    var detailsElement = document.createElement('p');
    detailsElement.textContent = details;
    modalBody.appendChild(detailsElement);

    // 创建打开方式标题
    var openMethodsTitleElement = document.createElement('h4');
    openMethodsTitleElement.textContent = '打开方式';
    modalBody.appendChild(openMethodsTitleElement);

    var buttonContainer = document.createElement('div');
    buttonContainer.className = 'button-container';
    modalBody.appendChild(buttonContainer);

    // 创建打开方式按钮
    for (var i = 0; i < openMethods.length; i++) {
        var link = document.createElement('a');
        var plat_name = "";
        var backcolor = "";

        switch (openMethods[i].name) {
            case 'h5':
                plat_name = "浏览器";
                backcolor = "#333";
                break;
            case 'wx':
                plat_name = "微信小程序";
                backcolor = "#07c160";
                break;
            case 'tb':
                plat_name = "淘宝";
                backcolor = "#ff6200";
                break;
            case 'zfb':
                plat_name = "支付宝";
                backcolor = "#1677ff";
                break;
            case 'elm':
                plat_name = "饿了么";
                backcolor = "#02b6fd";
                break;
            default:
                plat_name = openMethods[i].name;
                if (openMethods[i].color == undefined) {
                    backcolor = "#02b6fd";
                } else {
                    backcolor = openMethods[i].color;
                }
                break;
        }
        link.textContent = plat_name;
        link.className = 'open';
        var hrefurl = openMethods[i].url;

        if (hrefurl.startsWith('http')) {
            if (hrefurl.endsWith('.jpg') || hrefurl.endsWith('.png') || hrefurl.endsWith('.webp')) {
                // Use IIFE to capture the correct URL
                (function (url) {
                    link.onclick = function () {
                        showImg(url);
                    };
                })(hrefurl);
                hrefurl = "javascript:void(0);";
            } else {
                link.target = '_blank';
            }
        }
        link.style.backgroundColor = backcolor;
        link.href = hrefurl;
        buttonContainer.appendChild(link);
    }

    var closeContainer = document.createElement('div');
    closeContainer.className = 'close-button-container';
    modalBody.appendChild(closeContainer);

    // 创建关闭按钮
    var closeButton = document.createElement('button');
    closeButton.className = 'close-button';
    closeButton.innerText = '关闭';
    closeButton.onclick = function (event) {
        event.stopPropagation(); // 阻止事件冒泡，防止点击按钮时弹框被关闭
        document.body.removeChild(overlay); // 点击按钮时关闭弹框
    };
    closeContainer.appendChild(closeButton);

    overlay.appendChild(modal);
    document.body.appendChild(overlay);
}
