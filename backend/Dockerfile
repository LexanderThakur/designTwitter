FROM python:3.12-slim


WORKDIR /backend/

COPY requirements.txt requirements.txt


RUN pip install -r requirements.txt 



COPY . .

# RUN python manage.py seed


EXPOSE 8000

CMD ["sh", "-c", "python manage.py migrate && python manage.py seed && exec python manage.py runserver 0.0.0.0:8000"]