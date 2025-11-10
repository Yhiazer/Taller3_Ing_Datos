let classifier;
let trainBtn;
let uploadInput;
let status;
let result;
let uploadedImage;
let isModelReady = false;

const hatTypes = ['trillby_hat', 'beanie', 'jockey_hat'];

function setup() {
    noCanvas();
    trainBtn = select('#trainBtn');
    uploadInput = select('#uploadInput');
    status = select('#status');
    result = select('#result');

    const options = {
        task: 'imageClassification',
        inputs: [224, 224, 4],
        outputs: hatTypes.length
    };
    
    classifier = ml5.neuralNetwork(options);

    trainBtn.mousePressed(() => {
        console.log('Train button pressed');
        trainModel();
    });
    
    uploadInput.changed((e) => {
        console.log('File selected');
        handleUpload(e);
    });

    try {
        classifier.load('model/model.json', modelLoaded);
    } catch (error) {
        console.log('No pre-trained model found, starting fresh');
        modelLoaded();
    }
}

function modelLoaded() {
    console.log('Model ready');
    status.html('Model ready. You can train or classify images.');
}

async function trainModel() {
    console.log('Starting training process');
    status.html('Loading training images...');
    
    try {
        await addImagesToClassifier();
        status.html('All images loaded. Training in progress...');
        
        const trainingOptions = {
            epochs: 50,
            batchSize: 16
        };

        classifier.train(trainingOptions, (epoch, loss) => {
            status.html(`Training... Epoch: ${epoch}, Loss: ${loss}`);
        }, () => {
            console.log('Training complete');
            status.html('Training complete. Ready to classify.');
            isModelReady = true;
            classifier.save('model');
        });
    } catch (error) {
        console.error("Training error:", error);
        status.html('Error during training. Check console for details.');
    }
}

function addImagesToClassifier() {
    const promises = [];
    let loadedImages = 0;
    
    hatTypes.forEach(hatType => {
        for (let i = 1; i <= 50; i++) {
            const imgPath = `data/${hatType}/${hatType}_${i}.jpg`;
            const promise = new Promise((resolve, reject) => {
                loadImage(imgPath, img => {
                    loadedImages++;
                    status.html(`Loading images: ${loadedImages}/${hatTypes.length * 50}`);
                    let buffer = createGraphics(224, 224);
                    buffer.image(img, 0, 0, 224, 224);
                    classifier.addData(
                        { image: buffer.get() }, 
                        { label: hatType }
                    );
                    
                    buffer.remove();
                    resolve();
                }, () => {
                    console.error(`Failed to load image: ${imgPath}`);
                    reject(new Error(`Failed to load image: ${imgPath}`));
                });
            });
            promises.push(promise);
        }
    });
    
    return Promise.all(promises).then(() => {
        console.log('Normalizing data...');
        classifier.normalizeData();
    });
}

function handleUpload(event) {
    if (event.target.files && event.target.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            loadImage(e.target.result, img => {
                let buffer = createGraphics(224, 224);
                buffer.image(img, 0, 0, 224, 224);
                uploadedImage = buffer.get();
                buffer.remove();
                
                if (isModelReady) {
                    classifyImage();
                } else {
                    status.html('Please train the model first.');
                }
            });
        };
        reader.readAsDataURL(event.target.files[0]);
    }
}

function classifyImage() {
    if (!classifier || !isModelReady) {
        status.html('Model not ready. Please train first.');
        return;
    }

    status.html('Classifying...');
    classifier.classify({ image: uploadedImage }, (error, results) => {
        if (error) {
            console.error('Classification error:', error);
            status.html('Error classifying image.');
            return;
        }
        
        if (results && results[0]) {
            const confidence = results[0].confidence * 100;
            if (confidence > 80) {
                result.html(`Classification: ${results[0].label} (${confidence.toFixed(2)}% confident)`);
            } else {
                result.html(`Low confidence prediction: ${results[0].label} (${confidence.toFixed(2)}%)`);
            }
            status.html('Classification complete.');
        }
    });
}
