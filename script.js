document.addEventListener('DOMContentLoaded', () => {
    const somSelect = document.getElementById('som-select');
    const outletSelect = document.getElementById('outlet-select');
    const outletDataContainer = document.getElementById('outlet-data-container');
    const overallTimeWasteSpan = document.getElementById('overall_time_waste');
    const trackingIdSelect = document.getElementById('tracking-id-select');
    const billNo = document.getElementById('bill-no');
    const itemDetails = document.getElementById('item-details');
    const serviceDataContainer = document.querySelector('.service-data');
    const drillingTitle = document.querySelector('.cell_key.hidden');
    const drillingFormContainer = document.getElementById('drilling-form-container');
    const defaulterSelect = document.getElementById('defaulter-select');
    const drillingForm = document.getElementById('drilling-form');
    const formStatusMessage = document.getElementById('form-status-message');

    // Central loader logic
    const loaderOverlay = document.getElementById('loader-overlay');
    let activeFetches = 0;

    function showLoader() {
        activeFetches++;
        loaderOverlay.classList.remove('hidden');
    }

    function hideLoader() {
        activeFetches--;
        if (activeFetches === 0) {
            loaderOverlay.classList.add('hidden');
        }
    }

    // Fetch SOMs from a placeholder API
    showLoader();
    fetch('https://redash.box8.co.in/api/queries/39129/results.json?api_key=xipSjifNguUzleT9ICMOC6Aieq72T7ZzChFgqAfU&p_key=som')
        .then(response => response.json())
        .then(data => {
            const rows = data.query_result.data.rows;
            const uniqueRows = [...new Set(rows.map(r => r.SOM_Emplid))]; // Handle potential duplicates
            uniqueRows.forEach(somEmplid => {
                const option = document.createElement('option');
                option.value = somEmplid;
                option.textContent = somEmplid;
                somSelect.appendChild(option);

            });
        })
        .catch(error => {
            console.error('Error fetching SOMs:', error);
            // Handle error, e.g., show a message to the user
        })
        .finally(() => {
            hideLoader();
        });

    // Event listener for the SOM dropdown
    somSelect.addEventListener('change', (event) => {
        const selectedSomId = event.target.value;

        // Clear previous outlet options
        outletSelect.innerHTML = '';
        // Hide the outlet data section
        outletDataContainer.classList.add('hidden');
        resetOutletData();


        if (selectedSomId) {
            // Enable the outlet dropdown
            outletSelect.disabled = false;

            // Add a default option
            const defaultOption = document.createElement('option');
            defaultOption.value = "";
            defaultOption.textContent = '--Please choose an outlet--';
            outletSelect.appendChild(defaultOption);

            showLoader();
            fetch(`https://redash.box8.co.in/api/queries/39129/results.json?api_key=xipSjifNguUzleT9ICMOC6Aieq72T7ZzChFgqAfU&p_key=${selectedSomId}`)
            .then(response => response.json())
            .then(data => {
                const rows = data.query_result.data.rows;
                const uniqueOutlets = [...new Set(rows.map(r => r.outlet))];
                uniqueOutlets.forEach(outletName => {
                    const option = document.createElement('option');
                    option.value = outletName;
                    option.textContent = outletName;
                    outletSelect.appendChild(option);
                });
            })
            .catch(error => {
                console.error('Error fetching Outlets:', error);
                // Handle error, e.g., show a message to the user
            })
            .finally(() => {
                hideLoader();
            });

        } else {
            // If no SOM is selected, disable and reset the outlet dropdown
            outletSelect.disabled = true;
            outletSelect.innerHTML = '<option value="">--Select SOM first--</option>';
        }
    });

    // Event listener for the Outlet dropdown
    outletSelect.addEventListener('change', (event) => {
        const selectedOutlet = event.target.value;
        const selectedSom = somSelect.value;

        resetOutletData();

        if (selectedOutlet && selectedSom) {
            showLoader();
            fetch(`https://redash.box8.co.in/api/queries/39184/results.json?api_key=KJ23nB92kF7Mzq029CISdTi3G7cOV5VqXpUYfalx&p_outlet=${selectedOutlet}&p_tracking_id=na`)
                .then(response => response.json())
                .then(data => {
                    const rows = data.query_result.data.rows;
                    if (rows && rows.length > 0) {
                        const trackingIds = rows.map(row => row.tracking_id).filter(Boolean);
                        // const billNos = rows.map(row => row.bill_no).filter(Boolean);
                        trackingIdSelect.disabled = trackingIds.length === 0;
                        // billNoSelect.disabled = billNos.length === 0;
                        
                        trackingIds.forEach(trackingId => {
                            const option = document.createElement('option');
                            option.value = trackingId;
                            option.textContent = trackingId;
                            trackingIdSelect.appendChild(option);
                        });

                        // billNos.forEach(billNo => {
                        //     const option = document.createElement('option');
                        //     option.value = billNo;
                        //     option.textContent = billNo;
                        //     billNoSelect.appendChild(option);
                        // });
                    }
                    outletDataContainer.classList.remove('hidden');
                })
                .catch(error => console.error('Error fetching outlet data:', error))
                .finally(() => {
                    hideLoader();
                });

            
            showLoader();
            fetch(`https://redash.box8.co.in/api/queries/39249/results.json?api_key=s8c8uqaXmHb1WptjMYOAlGVBootj5j1NBwuF7KJz&p_outlet=${selectedOutlet}`)
                .then(response => response.json())
                .then(data => {
                    const rows = data.query_result.data.rows;
                    console.log(rows)
                    if (rows && rows.length > 0) {
                        const details = rows[0];
                        console.log(details)
                        document.getElementById('overall_time_waste').textContent = details.time_waste_percentage || '-';
                    } else {
                        // reset/hide if no data
                    }
                })
                .catch(error => console.error('Error fetching tracking ID data:', error))
                .finally(() => {
                    hideLoader();
                });

        } else {
            outletDataContainer.classList.add('hidden');
        }
    });

    // Event listener for the Tracking ID dropdown
    trackingIdSelect.addEventListener('change', (event) => {
        const selectedTrackingId = event.target.value;
        const selectedOutlet = outletSelect.value;

        defaulterSelect.disabled = true
        defaulterSelect.disabled = false

        if (selectedTrackingId && selectedOutlet) {
            // Fetch detailed data for the selected tracking ID
            showLoader();
            fetch(`https://redash.box8.co.in/api/queries/39184/results.json?api_key=KJ23nB92kF7Mzq029CISdTi3G7cOV5VqXpUYfalx&p_outlet=${selectedOutlet}&p_tracking_id=${selectedTrackingId}`)
                .then(response => response.json())
                .then(data => {
                    const rows = data.query_result.data.rows;
                    if (rows && rows.length > 0) {
                        const details = rows[0];

                        // Fill Service Data
                        document.getElementById('kds_visible_time').textContent = details.kds_time || '-';
                        document.getElementById('ideal_maketime').textContent = details.ideal_maketime || '-';
                        document.getElementById('actual_maketime').textContent = details.actual_maketime || '-';
                        document.getElementById('makeline_delay_duration').textContent = details.total_delay_duration || '-';
                        document.getElementById('prepared_time').textContent = details.prep_time || '-';
                        billNo.textContent = details.bill_no || '-';


                        // Unhide the data and form sections
                        serviceDataContainer.classList.remove('hidden');
                        drillingTitle.classList.remove('hidden');
                        drillingFormContainer.classList.remove('hidden');

                        

                    } else {
                        // reset/hide if no data
                    }
                })
                .catch(error => console.error('Error fetching tracking ID data:', error))
                .finally(() => {
                    hideLoader();
                });

            showLoader();
            fetch(`https://redash.box8.co.in/api/queries/39202/results.json?api_key=W2fZvKkMubFve2YSoNgpqP85sR0ARxAtuNwxlAYs&p_tracking_id=${selectedTrackingId}`)
                .then(response => response.json())
                .then(data => {
                    const rows = data.query_result.data.rows;
                    if (rows && rows.length > 0) {
                        const details = rows[0];
                        // Fill QC Data
                        document.getElementById('kds').textContent = details.kds || '-';
              
                        document.getElementById('box').textContent = details.box_qc || '-';
             
                        document.getElementById('mojo').textContent = details.mojo_qc || '-';
        
                        document.getElementById('routing').textContent = details.router_qc || '-';

                        document.getElementById('cut_table').textContent = details.cut_table_qc || '-';
        
                        document.getElementById('paratha').textContent = details.paratha_qc || '-';

                        itemDetails.textContent = details.items || '-';


                        

                        // Unhide the data and form sections
                        // serviceDataContainer.classList.remove('hidden');
                        // drillingTitle.classList.remove('hidden');
                        // drillingFormContainer.classList.remove('hidden');

                    } else {
                        // reset/hide if no data
                    }
                })
                .catch(error => console.error('Error fetching tracking ID data:', error))
                .finally(() => {
                    hideLoader();
                });

            showLoader();
            fetch(`https://redash.box8.co.in/api/queries/39209/results.json?api_key=wLUHOGS5zszVQW9EzCoIJQ2qsvktTutof1twpgAc&p_tracking_id=${selectedTrackingId}`)
                .then(response => response.json())
                .then(data => {
                    const rows = data.query_result.data.rows;
                    if (rows && rows.length > 0) {
                        const details = rows[0];

                        // console.log(details)
                        
                        document.getElementById('wait_time').textContent = details.wait_time || '-';
                        document.getElementById('outlet_return_time').textContent = details.completed || '-';
                        document.getElementById('dm_checkin_time').textContent = details.in_time || '-';
                        document.getElementById('ideal_round_trip_time').textContent = details['ideal_total+12'] || '-';
                        document.getElementById('dispatch_time').textContent = details.disp_time || '-';
                        document.getElementById('actual_round_trip_time').textContent = details.actual_total_trip_time || '-';
                        document.getElementById('customer_location').textContent = details.cust_address || '-';
                        document.getElementById('dm_delay_duration').textContent = details.time_wasted || '-';
                        document.getElementById('outlet_location').textContent = details.outlet_add || '-';
                        document.getElementById('dm_name').textContent = details.name || '-';
                        document.getElementById('trip_distance').textContent = details.trip_distance || '-';
                        document.getElementById('dm_emplid').textContent = details.emplid || '-';
                        document.getElementById('pickup_time').textContent = details.actual_pickup_time || '-';
                        document.getElementById('dm_phone_no').textContent = details.phone_number || '-|';
                        document.getElementById('out_time').textContent = details.actual_out_time || '-';
                        document.getElementById('position').textContent = details.position || '-';
                        document.getElementById('trip_time').textContent = details.actual_travel_time || '-';
                        document.getElementById('tenure').textContent = details.tenure || '-';
                        document.getElementById('customer_delivery_time').textContent = details.del_time || '-';
                        document.getElementById('dm_current_status').textContent = details.current_status || '-';
                        document.getElementById('return_time').textContent = details.actual_return_time || '-';

                    } else {
                        // reset/hide if no data
                    }
                })
                .catch(error => console.error('Error fetching tracking ID data:', error))
                .finally(() => {
                    hideLoader();
                });

            showLoader();
            fetch(`https://redash.box8.co.in/api/queries/39229/results.json?api_key=zN5vADMVv3g4ECe5xeMV74IfMPWOnhtDbEiD7mO8&p_tracking_id=${selectedTrackingId}`)
                .then(response => response.json())
                .then(data => {
                    const rows = data.query_result.data.rows;
                    console.log(rows)
                    if (rows && rows.length > 0) {
                        const details = rows[0];
                        console.log(details)
                        document.getElementById('pizza_pic_time').textContent = details.time || '-';
                    } else {
                        // reset/hide if no data
                    }
                })
                .catch(error => console.error('Error fetching tracking ID data:', error))
                .finally(() => {
                    hideLoader();
                });

            showLoader();
            fetch(`https://redash.box8.co.in/api/queries/39230/results.json?api_key=hLlbvKz3wJulzE37GJs6UAAXvTMQ3M3UHLuE3w6s&p_tracking_id=${selectedTrackingId}`)
                .then(response => response.json())
                .then(data => {
                    const rows = data.query_result.data.rows;
                    if (rows && rows.length > 0) {
                        const details = rows[0];
                        console.log(details)
                        document.getElementById('meal_pic_time').textContent = details.time || '-';
                    } else {
                        // reset/hide if no data
                    }
                })
                .catch(error => console.error('Error fetching tracking ID data:', error))
                .finally(() => {
                    hideLoader();
                });


            showLoader();
            fetch(`https://redash.box8.co.in/api/queries/39246/results.json?api_key=R4GRQHBAkTY3BXaBa8moUybmZLb575YjvYiRaN56&p_outlet=${selectedOutlet}`)
                .then(response => response.json())
                .then(data => {
                    const rows = data.query_result.data.rows;
                    if (rows && rows.length > 0) {
                        const defaulterName = rows.map(row => row.defaulter).filter(Boolean);
                        // const billNos = rows.map(row => row.bill_no).filter(Boolean);
                        defaulterSelect.disabled = defaulterName.length === 0;
                        // billNoSelect.disabled = billNos.length === 0;
                        
                        defaulterName.forEach(name => {
                            const option = document.createElement('option');
                            option.value = name;
                            option.textContent = name;
                            defaulterSelect.appendChild(option);
                        });

                    } else {
                        // reset/hide if no data
                    }
                })
                .catch(error => console.error('Error fetching tracking ID data:', error))
                .finally(() => {
                    hideLoader();
            });
        }
    });

    // Event listener for the drilling form submission
    drillingForm.addEventListener('submit', (event) => {
        event.preventDefault(); // Prevent the default page reload

        // Hide any previous status messages
        formStatusMessage.classList.add('hidden');
        formStatusMessage.textContent = '';
        formStatusMessage.className = 'hidden';

        // --- Form Validation Start ---
        const fieldsToValidate = [
            document.getElementById('defaulter-convo-select'),
            document.getElementById('defaulter-select'),
            document.getElementById('reason-select'),
            document.getElementById('convo-details')
        ];

        let isFormValid = true;

        // First, remove any existing invalid styles
        fieldsToValidate.forEach(field => field.classList.remove('invalid-field'));

        fieldsToValidate.forEach(field => {
            // Use trim() for textareas to ensure whitespace isn't counted as valid input
            const value = (field.tagName === 'TEXTAREA') ? field.value.trim() : field.value;
            
            if (!value) {
                isFormValid = false;
                field.classList.add('invalid-field');
            }
        });

        if (!isFormValid) {
            formStatusMessage.textContent = 'Please fill out all required fields.';
            formStatusMessage.className = 'form-status form-error';
            return; // Stop the submission
        }
        // --- Form Validation End ---

        // Disable submit button to prevent multiple submissions
        const submitButton = drillingForm.querySelector('.submit-btn');
        submitButton.disabled = true;

        showLoader();

        // --- Replace this with your Google Apps Script Web App URL ---
        const WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbyJOacjg47wlKbk1ERtwUolr52TOZ7IO6O-ljZwV3J1gsTukSTS6b7TsFhPdV6Mhk4iqA/exec';
        // -------------------------------------------------------------

        const submissionData = {
            tracking_id: trackingIdSelect.value,
            defaulterConvo: document.getElementById('defaulter-convo-select').value,
            defaulter: defaulterSelect.value,
            reason: document.getElementById('reason-select').value,
            details: document.getElementById('convo-details').value
        };

        // Using FormData is more robust for sending data to a Google Apps Script
        // as it avoids preflight/CORS issues that can arise with JSON.
        const formData = new FormData();
        for (const key in submissionData) {
            formData.append(key, submissionData[key]);
        }

        fetch(WEB_APP_URL, {
            method: 'POST',
            body: formData,
        })
        .then(response => response.json())
        .then(data => {
            if (data.result === 'success') {
                // --- IMPORTANT: Replace this with the URL of your Google Sheet ---
                const GOOGLE_SHEET_URL = 'https://docs.google.com/spreadsheets/d/1hD6_fYHG4LFQa1SPjpEPZqklRHLPRSKyWEWF9lKcKOE/edit?gid=0#gid=0';
                // --------------------------------------------------------------------
                formStatusMessage.innerHTML = `Form submitted successfully! You can check your submission <a href="${GOOGLE_SHEET_URL}" target="_blank">here</a>.`;
                formStatusMessage.className = 'form-status form-success';
                drillingForm.reset();
                // The lines below were causing the full UI to "refresh" on success.
                // By commenting them out, only the drilling form is cleared, and the data remains visible.
                // somSelect.value = "";
                // somSelect.dispatchEvent(new Event('change'));
            } else {
                throw new Error(data.error || 'An unknown error occurred during submission.');
            }
        })
        .catch(error => {
            console.error('Error submitting form:', error);
            formStatusMessage.textContent = `Error: ${error.message}`;
            formStatusMessage.className = 'form-status form-error';
        })
        .finally(() => {
            hideLoader();
            submitButton.disabled = false; // Re-enable the button
            // Hide the status message after 10 seconds
            setTimeout(() => {
                somSelect.value = "";
                somSelect.dispatchEvent(new Event('change'));
            }, 10000);
        });
    });

    // Also update the Apps Script on the Google side to handle FormData
    /*
    // function doPost(e) {
    //   var data = e.parameter; // Use e.parameter instead of e.postData.contents
    //   // ... rest of your script remains the same
    // }
    // */

    function resetOutletData() {
        trackingIdSelect.innerHTML = '<option value="">--Select an option--</option>';
        trackingIdSelect.disabled = true;
        serviceDataContainer.classList.add('hidden');
        drillingTitle.classList.add('hidden');
        drillingFormContainer.classList.add('hidden');
        defaulterSelect.disabled = true
        defaulterSelect.disabled = false
        billNo.textContent = '-';
        itemDetails.textContent = '-';
        
    }
});
