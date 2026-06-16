document.addEventListener("DOMContentLoaded", function () {

    let characteristic;

    const SERVICE_UUID = "12345678-1234-1234-1234-123456789abc";
    const CHAR_UUID    = "abcdefab-1234-5678-1234-abcdefabcdef";

    let seatGrid = document.getElementById("seatGrid");

    // ======================
    // CREATE SEATS (ALL RED INITIALLY)
    // ======================
    function createSeats() {

        for (let i = 1; i <= 10; i++) {

            let div = document.createElement("div");
            div.className = "seat occupied"; // RED INITIALLY
            div.id = "S" + i;

            div.innerHTML = `
                <img class="seat-img" src="seat_red_png.png">
                <div class="belt-circle belt-off"></div>
            `;

            seatGrid.appendChild(div);
        }
    }

    createSeats();

    // ======================
    // BLE CONNECT
    // ======================
    window.connectBLE = async function () {

        const device = await navigator.bluetooth.requestDevice({
            filters: [{ name: "ESP32_SENSOR_DATA" }],
            optionalServices: [SERVICE_UUID]
        });

        const server = await device.gatt.connect();
        const service = await server.getPrimaryService(SERVICE_UUID);

        characteristic = await service.getCharacteristic(CHAR_UUID);

        await characteristic.startNotifications();

        characteristic.addEventListener("characteristicvaluechanged", handleData);

        console.log("BLE Connected");
    }

    // ======================
    // DATA HANDLER
    // ======================
    function handleData(event) {

        let data = new TextDecoder().decode(event.target.value);
        let values = data.trim().split(",");

        if (values.length < 12) return;

        // ======================
        // SEAT UPDATE LOGIC
        // ======================
        for (let i = 0; i < 10; i++) {

            let seat = document.getElementById("S" + (i + 1));
            if (!seat) continue;

            let img = seat.querySelector(".seat-img");

            if (values[i] == "1") {

                // GREEN
                seat.classList.add("empty");
                seat.classList.remove("occupied");

                img.src = "Seat_Green_png.png";

            } else {

                // RED
                seat.classList.add("occupied");
                seat.classList.remove("empty");

                img.src = "seat_red_png.png";
            }
        }

        // ======================
        // BELT UPDATE
        // ======================
        updateBelt("S7", values[10]);
        updateBelt("S8", values[11]);
    }

    // ======================
    // BELT FUNCTION
    // ======================
    function updateBelt(seatId, beltValue) {

        let seat = document.getElementById(seatId);
        if (!seat) return;

        let circle = seat.querySelector(".belt-circle");

        circle.classList.remove("belt-on", "belt-off");

        if (beltValue == "1") {
            circle.classList.add("belt-on");
        } else {
            circle.classList.add("belt-off");
        }
    }

});