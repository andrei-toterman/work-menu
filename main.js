import 'https://esm.sh/@awesome.me/webawesome@3/dist/components/card/card.js';
import 'https://esm.sh/@awesome.me/webawesome@3/dist/components/details/details.js';
import { LitElement, html, css } from 'https://esm.sh/lit@3.3.3';
import { menuPerDay } from './menu.js';

class MenuPage extends LitElement {
    static styles = css`
        :host {
            display: block;
            max-width: 1000px;
            margin: auto;
            font-family: sans-serif
        }
        .grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
            gap: 20px;
        }
        wa-card p { white-space: pre-line; margin: 0; }
    `;

    render() {
        const renderItem = (item) => html`
            <wa-card>
                <img slot="media" src=${item.image} alt=${item.name}>
                <strong>${item.name}</strong>
                <p>${item.description ?? 'No description available.'}</p>
            </wa-card>
        `;

        const today = new Date();
        const renderDay = ([dateStr, items]) => {
            const date = new Date(dateStr + 'T00:00:00');
            const isToday = date.getDay() === today.getDay();
            const formattedDate = date.toLocaleDateString('en-US', {
                weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
            });

            return html`
                <wa-details summary=${formattedDate} ?open=${isToday}>
                    <div class="grid">${items.map(renderItem)}</div>
                </wa-details>
                <br>
            `;
        };

        return Object.entries(menuPerDay).map(renderDay);
    }
}

customElements.define('menu-page', MenuPage);
