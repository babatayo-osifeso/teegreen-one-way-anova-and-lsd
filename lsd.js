// Check if all treatments have equal replicates

function checkEqualReplicates(groups){

    let firstReplicate =
    groups[0].values.length;


    return groups.every(group =>
        group.values.length === firstReplicate
    );

}



// Equal replicate LSD

function calculateEqualLSD(groups, anova, alpha){

    let replicate =
    groups[0].values.length;


    let tValue =
    jStat.studentt.inv(
        1 - alpha / 2,
        anova.dfWithin
    );


    return (
        tValue *
        Math.sqrt(
            (2 * anova.MSwithin) /
            replicate
        )
    );

}



// Unequal replicate pairwise LSD

function calculatePairwiseLSD(group1, group2, anova, alpha){

    let n1 =
    group1.values.length;


    let n2 =
    group2.values.length;


    let tValue =
    jStat.studentt.inv(
        1 - alpha / 2,
        anova.dfWithin
    );


    return (
        tValue *
        Math.sqrt(
            anova.MSwithin *
            (
                (1 / n1) +
                (1 / n2)
            )
        )
    );

}



// Generate all LSD comparisons

function generateLSDComparisons(groups, anova, alpha){


    let comparisons = [];



    for(let i = 0; i < groups.length - 1; i++){


        for(let j = i + 1; j < groups.length; j++){


            let mean1 =
            calculateMean(groups[i].values);


            let mean2 =
            calculateMean(groups[j].values);



            let difference =
            Math.abs(
                mean1 - mean2
            );



            let lsd =
            calculatePairwiseLSD(
                groups[i],
                groups[j],
                anova,
                alpha
            );



            comparisons.push({

                treatment1:
                groups[i].name,


                treatment2:
                groups[j].name,


                meanDifference:
                difference,


                lsd:
                lsd,


                significant:
                difference > lsd

            });


        }


    }


    return comparisons;

}



// Assign superscript letters

function assignLetters(groups, comparisons){


    let treatments =
    groups.map(group=>{


        return {

            name:group.name,

            mean:
            calculateMean(group.values),

            letter:""

        };


    });



    treatments.sort(
        (a,b)=>b.mean-a.mean
    );



    let letters=[];



    treatments.forEach(treatment=>{


        let placed=false;



        for(let i=0;i<letters.length;i++){


            let compatible=true;



            letters[i].forEach(existing=>{


                let comparison =
                comparisons.find(item=>

                    (
                    item.treatment1===treatment.name &&
                    item.treatment2===existing.name
                    )

                    ||

                    (
                    item.treatment2===treatment.name &&
                    item.treatment1===existing.name
                    )

                );



                if(comparison &&
                comparison.significant){

                    compatible=false;

                }


            });



            if(compatible){


                letters[i].push(treatment);

                placed=true;

                break;

            }


        }



        if(!placed){

            letters.push([treatment]);

        }


    });



    letters.forEach((group,index)=>{


        let letter =
        String.fromCharCode(
            97 + index
        );


        group.forEach(item=>{

            item.letter=letter;

        });


    });



    return treatments;

}