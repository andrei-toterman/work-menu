async function getToken() {
    const url = 'https://api.joinprogram.com/oauth/token';
    const headers = {
        'accept': 'application/json, text/plain, */*',
        'accept-encoding': 'gzip, deflate, br, zstd',
        'accept-language': 'en-US,en;q=0.5',
        'connection': 'keep-alive',
        'content-type': 'application/json',
        'host': 'api.joinprogram.com',
        'origin': 'https://menu.joinprogram.com',
        'referer': 'https://menu.joinprogram.com/',
        'sec-fetch-dest': 'empty',
        'sec-fetch-mode': 'cors',
        'sec-fetch-site': 'same-site',
        'user-agent': 'Mozilla/5.0 (X11; Linux x86_64; rv:137.0) Gecko/20100101 Firefox/137.0',
    };
    const requestBody = {
        'client_id': '3',
        'client_secret': '2o3sF2uoTdp2fDDV1ol3jSV54fmngtZKNBrRf8Tg',
        'grant_type': 'client_credentials',
    };

    const response = await fetch(url, {
        method: 'POST',
        headers: headers,
        body: JSON.stringify(requestBody),
    });

    return await response.json().then((data) => data['access_token']);
}

async function getMenu(date, token) {
    const url = 'https://api.joinprogram.com/graphql';
    const headers = {
        'accept': '*/*',
        'accept-encoding': 'gzip, deflate, br, zstd',
        'accept-language': 'en-US,en;q=0.5',
        'authorization': `Bearer ${token}`,
        'connection': 'keep-alive',
        'content-type': 'application/json',
        'host': 'api.joinprogram.com',
        'origin': 'https://menu.joinprogram.com',
        'referer': 'https://menu.joinprogram.com/',
        'sec-fetch-dest': 'empty',
        'sec-fetch-mode': 'cors',
        'sec-fetch-site': 'same-site',
        'user-agent': 'Mozilla/5.0 (X11; Linux x86_64; rv:137.0) Gecko/20100101 Firefox/137.0',
    };
    const query = `{
        dailyMenu(clientID: "11", date: "${date}", filters: {
            productTypes: [MEAL]
            restaurants: ["17", "18", "19", "222"]
        }) {
            restaurants {
                items {
                    name
                    description
                    images {
                        original
                    }
                }
            }
        }
    }`;
    const response = await fetch(url, {
        method: 'POST',
        headers: headers,
        body: JSON.stringify({ 'query': query }),
    });

    const menu = await response.json();
    return menu.data.dailyMenu.restaurants
        .flatMap((restaurant) => restaurant.items)
        .filter((item) => !item.description?.includes('Breakfast will be served'))
        .filter((item) => !item.description?.includes('Start your day the NYC way'))
        .map((item) => ({
            name: item.name,
            image: item.images.original,
            description: item.description
                ?.replace(/\t/g, '')
                .replace(/\n+/g, '\n')
                .trimEnd(),
        }));
}

function dateToStr(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function getDateForDay(i) {
    // how many days do we have to offset until Monday?
    // if it's Sunday or Saturday, we want next Monday
    // Sunday is day 0 in JS
    const dateOffsets = [1, 0, -1, -2, -3, -4, 2];
    const date = new Date();
    const currentDay = date.getDay();
    date.setDate(date.getDate() + dateOffsets[currentDay] + i);
    return date;
}

async function isHoliday(dateStr) {
    const url = `https://randomapi.dev/api/holidays/check?country=NL&date=${dateStr}`;
    const response = await fetch(url);
    const data = await response.json();
    return data.data.isPublicHoliday;
}

const token = await getToken();
const allDates = [];
for (let i = 0; i < 5; i++) {
    allDates.push(dateToStr(getDateForDay(i)));
}

const holidayChecks = await Promise.all(allDates.map((date) => isHoliday(date)));
const dates = allDates.filter((_, i) => !holidayChecks[i]);

const menus = await Promise.all(dates.map((date) => getMenu(date, token)));
const menuPerDay = menus.reduce((obj, element, i) => {
    obj[dates[i]] = element;
    return obj;
}, {});

console.log(`// updated on ${new Date().toISOString()}\nexport const menuPerDay = ${JSON.stringify(menuPerDay, null, 2)};`);
