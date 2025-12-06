// Fallback functionality when DataStar doesn't load
document.addEventListener('DOMContentLoaded', function() {
    // Check if DataStar loaded by testing if it processes attributes
    setTimeout(function() {
        // Create a test element to see if DataStar processes it
        const testDiv = document.createElement('div');
        testDiv.setAttribute('data-signals', '{"testLoaded": true}');
        testDiv.style.display = 'none';
        document.body.appendChild(testDiv);
        
        setTimeout(function() {
            // If DataStar is working, it should have processed the data-signals attribute
            const dataStarWorking = testDiv.dataset.signals !== undefined || 
                                   document.querySelector('[data-signals]') !== testDiv;
            
            testDiv.remove();
            
            if (!dataStarWorking) {
                console.log('DataStar not working, adding fallback functionality');
                if (window.clientLogger) {
                    window.clientLogger.logWarning('DataStar not working, using fallback');
                }
                addFallbackHandlers();
            } else {
                console.log('DataStar is working!');
                if (window.clientLogger) {
                    window.clientLogger.logInfo('DataStar is working properly');
                }
            }
        }, 500);
    }, 1000);
});

function addFallbackHandlers() {
    // Add click handlers for data-star buttons
    document.querySelectorAll('[data-star-get], [data-star-post]').forEach(button => {
        button.addEventListener('click', async function(e) {
            e.preventDefault();
            
            if (window.clientLogger) {
                window.clientLogger.logInfo('Fallback handler triggered', {
                    buttonText: this.textContent?.trim(),
                    dataStarGet: this.getAttribute('data-star-get'),
                    dataStarPost: this.getAttribute('data-star-post')
                });
            }
            
            const url = this.getAttribute('data-star-get') || this.getAttribute('data-star-post');
            const method = this.getAttribute('data-star-get') ? 'GET' : 'POST';
            const target = this.getAttribute('data-star-target');
            const vals = this.getAttribute('data-star-vals');
            
            try {
                let fetchUrl = url;
                let options = { method };
                
                if (method === 'GET' && vals) {
                    // Parse vals and add to URL
                    const valsObj = JSON.parse(vals);
                    const params = new URLSearchParams();
                    
                    Object.keys(valsObj).forEach(key => {
                        let value = valsObj[key];
                        if (value.startsWith('#')) {
                            // Get value from element
                            const el = document.querySelector(value);
                            value = el ? el.value : '';
                        }
                        params.append(key, value);
                    });
                    
                    fetchUrl += '?' + params.toString();
                } else if (method === 'POST' && vals) {
                    // Parse vals and add to body
                    const valsObj = JSON.parse(vals);
                    Object.keys(valsObj).forEach(key => {
                        let value = valsObj[key];
                        if (value.startsWith('#')) {
                            const el = document.querySelector(value);
                            valsObj[key] = el ? el.value : '';
                        }
                    });
                    
                    options.headers = { 'Content-Type': 'application/json' };
                    options.body = JSON.stringify(valsObj);
                }
                
                const response = await fetch(fetchUrl, options);
                const html = await response.text();
                
                if (window.clientLogger) {
                    window.clientLogger.logInfo('Fallback request successful', {
                        url: fetchUrl,
                        method,
                        status: response.status
                    });
                }
                
                if (target) {
                    const targetEl = document.querySelector(target);
                    if (targetEl) {
                        targetEl.innerHTML = html;
                    }
                } else {
                    // Show in a default location
                    showResult(html);
                }
                
            } catch (error) {
                console.error('Fallback request failed:', error);
                if (window.clientLogger) {
                    window.clientLogger.logError('Fallback request failed', {
                        url,
                        method,
                        error: error.message,
                        stack: error.stack
                    });
                }
                showResult(`<div style="color: red;">Error: ${error.message}</div>`);
            }
        });
    });
}

function showResult(html) {
    let resultDiv = document.getElementById('fallback-result');
    if (!resultDiv) {
        resultDiv = document.createElement('div');
        resultDiv.id = 'fallback-result';
        resultDiv.style.cssText = 'margin: 20px 0; padding: 15px; border: 1px solid #ddd; border-radius: 4px; background: #f9f9f9;';
        document.querySelector('.container').appendChild(resultDiv);
    }
    resultDiv.innerHTML = html;
}
