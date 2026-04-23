import re


def extract_text_from_file(file):
    """Extract text from various file types - simplified version"""
    try:
        file_extension = file.name.split('.')[-1].lower()
        
        if file_extension == 'txt':
            return extract_text_from_txt(file)
        else:
            return f"Text extraction not available for {file_extension} files. Please upload TXT files for now."
    except Exception as e:
        return f"Error extracting text: {str(e)}"


def extract_text_from_txt(file):
    """Extract text from TXT file"""
    try:
        text = file.read().decode('utf-8')
        return text
    except UnicodeDecodeError:
        try:
            text = file.read().decode('latin-1')
            return text
        except:
            return "Error decoding text file"


def clean_medical_text(text):
    """Clean and preprocess medical text"""
    # Remove extra whitespace
    text = re.sub(r'\s+', ' ', text)
    
    # Remove special characters but keep medical symbols
    text = re.sub(r'[^\w\s\-\.\,\:\;\(\)\[\]/%°]', '', text)
    
    return text.strip()


def extract_key_medical_info(text):
    """Extract key medical information from text"""
    medical_info = {}
    
    # Common patterns for medical information
    patterns = {
        'patient_name': r'(?i)(?:patient|name)[:\s]+([A-Za-z\s]+)',
        'age': r'(?i)(?:age|aged?)[:\s]+(\d+)',
        'gender': r'(?i)(?:gender|sex)[:\s]+(male|female|other)',
        'diagnosis': r'(?i)(?:diagnosis|impression)[:\s]+([^.]+)',
        'medications': r'(?i)(?:medication|drug|medicine)s?[:\s]+([^.]+)',
        'symptoms': r'(?i)(?:symptom|complaint)s?[:\s]+([^.]+)',
        'treatment': r'(?i)(?:treatment|therapy)[:\s]+([^.]+)',
    }
    
    for key, pattern in patterns.items():
        match = re.search(pattern, text)
        if match:
            medical_info[key] = match.group(1).strip()
    
    return medical_info
