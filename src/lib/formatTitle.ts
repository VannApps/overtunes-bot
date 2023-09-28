export function formatTitle(title: string) {
    // Use a regular expression to remove text enclosed in square brackets or parentheses
    const cleanedTitle = title.replace(/\[[^\]]*\]|\([^)]*\)/g, '').trim();

    // Split the cleaned title into words
    const words = cleanedTitle.split(' ');

    // Capitalize the first letter of each word
    const capitalizedWords = words.map(word => {
        if (word.length > 0) {
            return word.charAt(0).toUpperCase() + word.slice(1);
        } else {
            return '';
        }
    });

    // Join the capitalized words back together
    const capitalizedTitle = capitalizedWords.join(' ');

    return capitalizedTitle;
}