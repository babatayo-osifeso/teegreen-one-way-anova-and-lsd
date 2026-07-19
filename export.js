const exportBtn = document.getElementById("exportCSV");


if(exportBtn){


exportBtn.addEventListener("click",()=>{


    if(!document.getElementById("results").innerHTML.trim()){

        alert("Please run analysis first.");

        return;

    }


    let workbook =
    XLSX.utils.book_new();



    let data = [];



    data.push(
        ["Teegreen One-Way ANOVA Calculator"]
    );


    data.push([]);



    data.push(
        ["Mean ± SD Results"]
    );


    data.push(
        ["Treatment","Replicates (n)","Mean ± SD"]
    );



    let tables =
    document.querySelectorAll("#results table");



    // Mean ± SD table

    tables[0]
    .querySelectorAll("tr")
    .forEach((row,index)=>{


        if(index > 0){

            let cells =
            row.querySelectorAll("td");


            data.push([

                cells[0].innerText,

                cells[1].innerText,

                toSuperscript(cells[2].innerText)

            ]);

        }


    });



    data.push([]);



    // LSD Comparison Table (Unequal Replicates)

    if(window.lsdComparisons){


        data.push(
            ["LSD Comparison"]
        );


        data.push([

            "Comparison",

            "Mean Difference",

            "LSD",

            "Significant?"

        ]);



        window.lsdComparisons.forEach(item=>{


            data.push([

                `${item.treatment1} vs ${item.treatment2}`,

                item.meanDifference.toFixed(4),

                item.lsd.toFixed(4),

                item.significant ? "Yes" : "No"

            ]);


        });


        data.push([]);

    }





    // ANOVA Result

    data.push(
        ["ANOVA Result"]
    );



    // Find ANOVA table

    let anovaTable;


    if(window.lsdComparisons){

        anovaTable = tables[1];

    }else{

        anovaTable = tables[1];

    }



    anovaTable
    .querySelectorAll("tr")
    .forEach(row=>{


        let rowData=[];


        row.querySelectorAll("th,td")
        .forEach(cell=>{


            rowData.push(
                cell.innerText
            );


        });


        data.push(rowData);


    });





    let worksheet =
    XLSX.utils.aoa_to_sheet(data);



    worksheet["!cols"] = [

        {wch:30},

        {wch:18},

        {wch:25},

        {wch:18},

        {wch:18},

        {wch:18},

        {wch:15}

    ];



    XLSX.utils.book_append_sheet(

        workbook,

        worksheet,

        "ANOVA Result"

    );



    XLSX.writeFile(

        workbook,

        "Teegreen_ANOVA_Result.xlsx"

    );


});


}




function toSuperscript(text){


    const map = {

        "a":"ᵃ",

        "b":"ᵇ",

        "c":"ᶜ",

        "d":"ᵈ",

        "e":"ᵉ",

        "f":"ᶠ",

        "g":"ᵍ"

    };


    return text.replace(

        /([a-z]+)$/i,

        match =>

        match
        .toLowerCase()
        .split("")
        .map(letter=>map[letter] || letter)
        .join("")

    );


}