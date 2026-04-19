import argparse
from pathlib import Path

import torch
from PIL import Image
from torch.utils.data import DataLoader, random_split
from torchvision import transforms
from torchvision.datasets import ImageFolder
from transformers import AutoImageProcessor, AutoModelForImageClassification


def collate_batch(batch):
    images, labels = zip(*batch)
    return list(images), torch.tensor(labels)


def evaluate(model, processor, loader, device):
    model.eval()
    correct = 0
    total = 0
    with torch.no_grad():
        for images, labels in loader:
            inputs = processor(images=images, return_tensors="pt").to(device)
            labels = labels.to(device)
            outputs = model(**inputs)
            preds = outputs.logits.argmax(dim=-1)
            correct += (preds == labels).sum().item()
            total += labels.numel()
    return correct / total if total else 0.0


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--data-dir", required=True)
    parser.add_argument("--output-dir", default="trained-verifake-model")
    parser.add_argument("--base-model", default="umm-maybe/ai-image-detector")
    parser.add_argument("--epochs", type=int, default=2)
    parser.add_argument("--batch-size", type=int, default=4)
    parser.add_argument("--learning-rate", type=float, default=2e-5)
    args = parser.parse_args()

    data_dir = Path(args.data_dir)
    if not data_dir.exists():
        raise FileNotFoundError(f"{data_dir} does not exist")

    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    processor = AutoImageProcessor.from_pretrained(args.base_model)
    dataset = ImageFolder(
        data_dir,
        transform=transforms.Compose([
            transforms.Lambda(lambda image: image.convert("RGB")),
        ]),
    )

    train_size = int(len(dataset) * 0.85)
    val_size = len(dataset) - train_size
    train_dataset, val_dataset = random_split(dataset, [train_size, val_size])
    train_loader = DataLoader(train_dataset, batch_size=args.batch_size, shuffle=True, collate_fn=collate_batch)
    val_loader = DataLoader(val_dataset, batch_size=args.batch_size, shuffle=False, collate_fn=collate_batch)

    model = AutoModelForImageClassification.from_pretrained(
        args.base_model,
        num_labels=len(dataset.classes),
        id2label={i: label.upper() for i, label in enumerate(dataset.classes)},
        label2id={label.upper(): i for i, label in enumerate(dataset.classes)},
        ignore_mismatched_sizes=True,
    ).to(device)

    optimizer = torch.optim.AdamW(model.parameters(), lr=args.learning_rate)
    model.train()

    for epoch in range(args.epochs):
        total_loss = 0.0
        for images, labels in train_loader:
            inputs = processor(images=images, return_tensors="pt").to(device)
            labels = labels.to(device)
            outputs = model(**inputs, labels=labels)
            loss = outputs.loss
            loss.backward()
            optimizer.step()
            optimizer.zero_grad()
            total_loss += loss.item()
        accuracy = evaluate(model, processor, val_loader, device)
        print(f"epoch={epoch + 1} loss={total_loss:.4f} validation_accuracy={accuracy:.3f}")
        model.train()

    output_dir = Path(args.output_dir)
    output_dir.mkdir(parents=True, exist_ok=True)
    model.save_pretrained(output_dir)
    processor.save_pretrained(output_dir)
    print(f"saved_model={output_dir}")


if __name__ == "__main__":
    main()