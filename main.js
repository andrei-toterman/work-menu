import 'https://esm.sh/@shoelace-style/shoelace@2.20.1';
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
        sl-card p { white-space: pre-line; margin: 0; }
    `;

    render() {
        const renderItem = (item) => html`
            <sl-card>
                <img slot="image" src=${item.image} alt=${item.name}>
                <strong>${item.name}</strong>
                <p>${item.description ?? 'No description available.'}</p>
            </sl-card>
        `;

        const today = new Date();
        const renderDay = ([dateStr, items]) => {
            const date = new Date(dateStr + 'T00:00:00');
            const isToday = date.getDay() === today.getDay();
            const formattedDate = date.toLocaleDateString('en-US', {
                weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
            });

            return html`
                <sl-details summary=${formattedDate} ?open=${isToday}>
                    <div class="grid">${items.map(renderItem)}</div>
                </sl-details>
                <br>
            `;
        };

        return Object.entries(menuPerDay).map(renderDay);
    }
}

customElements.define('menu-page', MenuPage);
