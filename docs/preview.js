// Only the height of this local specimen crosses the frame boundary.
if (window.parent !== window) {
    const root = document.getElementById('doc-specimen');
    let queued = false;
    let previous = 0;
    function resize() {
        if (queued) return;
        queued = true;
        requestAnimationFrame(() => {
            queued = false;
            const bounds = root.getBoundingClientRect();
            let height = Math.max(root.scrollHeight,bounds.height);
            // Expanded menus can extend outside their positioned header. Count their
            // visible geometry without including viewport-fixed contact docks.
            for (const panel of root.querySelectorAll('details[open] > :not(summary), dialog[open]')) {
                if (!panel.getClientRects().length) continue;
                if (panel.matches('dialog')) height = Math.max(height, panel.scrollHeight + 48);
                else if (getComputedStyle(panel).position === 'absolute') {
                    height = Math.max(height, panel.getBoundingClientRect().bottom - bounds.top + 20);
                }
            }
            height = Math.ceil(height);
            if (height === previous) return;
            previous = height;
            window.parent.postMessage({type:'backroads-preview',height},location.protocol === 'file:' ? '*' : location.origin);
        });
    }
    new ResizeObserver(resize).observe(root);
    new MutationObserver(resize).observe(root, {subtree:true, attributes:true, attributeFilter:['open','hidden','aria-expanded','style']});
    window.addEventListener('load',resize);
    window.addEventListener('resize',resize);
    document.addEventListener('toggle',resize,true);
    resize();
}
