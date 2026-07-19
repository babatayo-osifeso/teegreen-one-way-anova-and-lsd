const groupsContainer = document.getElementById("groupsContainer");

const addGroupBtn = document.getElementById("addGroup");
const exampleBtn = document.getElementById("exampleData");
const clearBtn = document.getElementById("clearAll");
const analyzeBtn = document.getElementById("analyze");

const results = document.getElementById("results");



// Create new treatment group

function createGroup(){

    const group = document.createElement("div");

    group.classList.add("group");


    group.innerHTML = `

    <h3 class="treatmentNumber">
    Treatment
    </h3>


    <input
    type="text"
    class="groupName"
    placeholder="Treatment name"
    >


    <textarea
class="dataInput"
placeholder="Enter replicate values"></textarea>


    <button class="removeGroup">
    Remove
    </button>

    `;


    return group;

}





// Update treatment numbers

function updateTreatmentNumbers(){

    const groups =
    document.querySelectorAll(".group");


    groups.forEach((group,index)=>{

        group.querySelector(".treatmentNumber")
        .textContent =
        `Treatment ${index + 1}`;

    });

}





// Add treatment

addGroupBtn.addEventListener("click",()=>{

    groupsContainer.appendChild(
        createGroup()
    );


    updateTreatmentNumbers();

});







// Remove treatment

groupsContainer.addEventListener("click",(event)=>{


    if(event.target.classList.contains("removeGroup")){


        const groups =
        document.querySelectorAll(".group");


        if(groups.length > 2){


            event.target.parentElement.remove();

            updateTreatmentNumbers();


        }else{

            alert(
            "At least two treatment groups are required."
            );

        }


    }


});







// Clean data input

function parseData(input){

    return input

    .replace(/,/g," ")

    .trim()

    .split(/\s+/)

    .map(Number)

    .filter(value=>!isNaN(value));

}

function calculateMean(values){

    return values.reduce((a,b)=>a+b,0) / values.length;

}



function calculateSD(values){

    let mean = calculateMean(values);


    let variance =
    values.reduce((sum,value)=>{

        return sum + Math.pow(value - mean,2);

    },0) / (values.length - 1);



    return Math.sqrt(variance);

}







// Collect data

function collectData(){


    const names =
    document.querySelectorAll(".groupName");


    const inputs =
    document.querySelectorAll(".dataInput");


    let groups=[];



    for(let i=0;i<names.length;i++){


        let name =
        names[i].value.trim()
        ||
        `Treatment ${i+1}`;



        let values =
        parseData(inputs[i].value);



        if(values.length > 0){


            let duplicate =
            groups.some(group=>
            group.name.toLowerCase()
            ===
            name.toLowerCase()
            );


            if(duplicate){

                alert(
                `Duplicate treatment name: ${name}`
                );

                return [];

            }



            groups.push({

                name:name,

                values:values

            });


        }


    }


    return groups;


}








// Load example data

exampleBtn.addEventListener("click",()=>{


    let groups =
    document.querySelectorAll(".group");



    groups[0].querySelector(".groupName").value =
    "Control";


    groups[0].querySelector(".dataInput").value =
    "10,12,14";



    groups[1].querySelector(".groupName").value =
    "Treatment A";


    groups[1].querySelector(".dataInput").value =
    "20 22 24";



});








// Clear all

clearBtn.addEventListener("click",()=>{


    groupsContainer.innerHTML="";


    groupsContainer.appendChild(createGroup());

    groupsContainer.appendChild(createGroup());


    updateTreatmentNumbers();


    results.innerHTML="";


});









// Run ANOVA

analyzeBtn.addEventListener("click",()=>{


    let groups =
    collectData();



    if(groups.length < 2){


        results.innerHTML =
        "<p>Please enter at least two valid treatment groups.</p>";


        return;

    }



    let alpha =
    Number(
    document.getElementById("alpha").value
    );



    let result =
oneWayANOVA(groups,alpha);


let equalReplicates =
checkEqualReplicates(groups);


let comparisons =
generateLSDComparisons(
    groups,
    result,
    alpha
);

window.lsdComparisons = comparisons;

let letters =
assignLetters(
    groups,
    comparisons
);



let lsdSection = "";


if(equalReplicates){


    let lsdValue =
    calculateEqualLSD(
        groups,
        result,
        alpha
    );


    lsdSection = `

    <h3>LSD Test Result</h3>

    <p>
    <strong>Replication Type:</strong> Equal
    </p>

    <p>
    LSD (α = ${alpha}) =
    ${lsdValue.toFixed(4)}
    </p>

    <p>
    Treatments sharing the same superscript letter are not significantly different.
    </p>

    `;


}else{


    let comparisonTable = "";


    comparisons.forEach(item=>{


        comparisonTable += `

        <tr>

        <td>${item.treatment1} vs ${item.treatment2}</td>

        <td>${item.meanDifference.toFixed(4)}</td>

        <td>${item.lsd.toFixed(4)}</td>

        <td>
        ${
        item.significant
        ?
        "Yes"
        :
        "No"
        }
        </td>

        </tr>

        `;


    });



    lsdSection = `

    <h3>LSD Test Result</h3>


    <p>
    <strong>Replication Type:</strong> Unequal
    </p>


    <p>
    Pairwise LSD comparisons were calculated because treatments have different numbers of replicates.
    </p>



    <table>

    <tr>
    <th>Comparison</th>
    <th>Mean Difference</th>
    <th>LSD</th>
    <th>Significant?</th>
    </tr>


    ${comparisonTable}


    </table>


   <p>
Treatments with a mean difference greater than the corresponding LSD value are significantly different.
</p>

    `;


}

let meanTable = "";


groups.forEach(group=>{


    let mean =
    calculateMean(group.values);


    let sd =
    calculateSD(group.values);



    let letter = "";



    if(letters.length > 0){


        let found =
        letters.find(item=>
        item.name === group.name
        );


        if(found){

            letter =
            found.letter;

        }


    }



    meanTable += `

    <tr>

    <td>${group.name}</td>

    <td>${group.values.length}</td>

    <td>
    ${mean.toFixed(2)} ± ${sd.toFixed(2)}
    <sup>${letter}</sup>
    </td>

    </tr>

    `;


});


    results.innerHTML = `
    <h2>Mean ± SD Results</h2>

<table>

<tr>
<th>Treatment</th>
<th>Replicates (n)</th>
<th>Mean ± SD</th>
</tr>

${meanTable}

</table>


 <p>
    Treatments sharing the same superscript letter are not significantly different.
    </p>
    
    ${lsdSection}

<h2>ANOVA Result</h2>


    <table border="1" cellpadding="8">


    <tr>

    <th>Source</th>
    <th>SS</th>
    <th>df</th>
    <th>MS</th>
    <th>F-calculated</th>
    <th>F-tabulated</th>
    <th>P-value</th>

    </tr>



    <tr>

    <td>Treatment</td>

    <td>${result.SSbetween.toFixed(4)}</td>

    <td>${result.dfBetween}</td>

    <td>${result.MSbetween.toFixed(4)}</td>

    <td rowspan="2">${result.Fcalculated.toFixed(4)}</td>

    <td rowspan="2">${result.Ftabulated.toFixed(4)}</td>

    <td rowspan="2">${result.pValue.toFixed(4)}</td>


    </tr>




    <tr>

    <td>Error</td>

    <td>${result.SSwithin.toFixed(4)}</td>

    <td>${result.dfWithin}</td>

    <td>${result.MSwithin.toFixed(4)}</td>


    </tr>



    <tr>

    <td>Total</td>

    <td>${result.SStotal.toFixed(4)}</td>

    <td>${result.dfTotal}</td>

    <td>-</td>

    <td>-</td>

    <td>-</td>

    <td>-</td>

    </tr>


    </table>




   <h3>Conclusion</h3>

<p>

${
result.Fcalculated > result.Ftabulated

?

`F-calculated (${result.Fcalculated.toFixed(3)}) is greater than F-tabulated (${result.Ftabulated.toFixed(3)}). There is a significant difference among the treatment means at P < ${alpha}.`

:

`F-calculated (${result.Fcalculated.toFixed(3)}) is less than F-tabulated (${result.Ftabulated.toFixed(3)}). There is no significant difference among the treatment means at P > ${alpha}.`

}

</p>


    `;



});