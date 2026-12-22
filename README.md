# VELAR Motors | Interactive car showroom

[Live demo / Открыть демо](https://velar-trio-lab.vshu2025.chatgpt.site/velar/)

![VELAR Motors](media/dc3e.jpg)

Buyers want to explore options and estimate the cost before a visit.

**Try it**  Repaint the coupe, switch on its lights and compare the models. Estimate a trade-in in the garage.

**Scope**  Concept model. Test drives are saved locally. 

**Built with**  React · TypeScript · Three.js · React · GSAP

## Run locally

Node.js 24 and Python 3.11+. The demo uses Russian UI and fictional data.

```sh
npm ci
npm run build
npm test
python -m http.server 8080 --directory dist
```

Open http://localhost:8080. Publish the contents of dist on a static host. Keep private credentials outside the web build.

## 3D-ателье для автосалона

Покупателю важно увидеть комплектацию и оценить доплату до визита в салон.

Поменяйте цвет купе, включите фары и сравните комплектации. В гараже можно рассчитать доплату за обмен.

Модель концептуальная. Тест-драйв записывается локально. Данные демонстрационные. Для локального запуска выполните команды выше.
